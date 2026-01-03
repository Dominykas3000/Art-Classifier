import logging
import os
import tempfile
from functools import lru_cache

import numpy as np
from django.http import QueryDict
from django.conf import settings
from django.shortcuts import get_object_or_404
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters, generics, status
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .labels import DB_KEYS
from .models import ArtPiece
from .serializers import ArtPieceSerializer

logger = logging.getLogger(__name__)

LOW_CONFIDENCE_THRESHOLD = 0.45

class ArtPieceListView(generics.ListAPIView):
    queryset = ArtPiece.objects.all().order_by("-id")
    serializer_class = ArtPieceSerializer
    pagination_class = PageNumberPagination
    pagination_class.page_size = 50  
    pagination_class.page_size_query_param = "size"  
    pagination_class.max_page_size = 1000  
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["description", "artist"]
    ordering_fields = ["id", "width", "height", "genre_count"]

    def get_queryset(self):
        queryset = super().get_queryset()
        genre = self.request.query_params.get("genre")
        if not genre:
            return queryset
        if genre not in DB_KEYS:
            return queryset.none()
        matched = [art for art in queryset if genre in (art.selected_genres or [])]
        return matched



class ArtPieceClassifyView(generics.GenericAPIView):
    parser_classes = (MultiPartParser, FormParser)

    def post(self, request, *args, **kwargs):
        image = request.FILES.get("image") or request.FILES.get("file")
        if not image:
            return Response({"image": "Image file is required."}, status=status.HTTP_400_BAD_REQUEST)

        width = height = 0
        try:
            from PIL import Image
            image.seek(0)
            with Image.open(image) as img:
                width, height = img.size
            image.seek(0)
        except Exception:
            pass

        with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as tmp:
            for chunk in image.chunks():
                tmp.write(chunk)
            tmp_path = tmp.name

        try:
            top5 = classify_image(tmp_path)
        except Exception as e:
            logger.exception("Classification failed")
            return Response(
                {"detail": f"Classification failed: {type(e).__name__}: {e}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
        finally:
            try:
                os.remove(tmp_path)
            except Exception:
                pass

        return Response(
            {
                "filename": image.name,
                "width": width,
                "height": height,
                "predicted_genres": top5,
                "low_confidence": max((item.get("prob", 0) for item in top5), default=0) < LOW_CONFIDENCE_THRESHOLD,
                "allowed_genres": DB_KEYS,
            },
            status=status.HTTP_200_OK,
        )


class ArtPieceUploadView(generics.CreateAPIView):
    queryset = ArtPiece.objects.all()
    serializer_class = ArtPieceSerializer
    parser_classes = (MultiPartParser, FormParser)
    permission_classes = [IsAuthenticated]

    def create(self, request, *args, **kwargs):
        data = QueryDict(mutable=True)
        for key in request.data.keys():
            if key in request.FILES:
                continue
            if hasattr(request.data, "getlist"):
                for value in request.data.getlist(key):
                    data.appendlist(key, value)
            else:
                data[key] = request.data.get(key)
        image = request.FILES.get("image") or request.FILES.get("file")
        if not image:
            return Response({"image": "Image file is required."}, status=status.HTTP_400_BAD_REQUEST)

        if not data.get("filename"):
            data["filename"] = image.name

        if not data.get("title") and data.get("artwork_name"):
            data["title"] = data.get("artwork_name")

        if not data.get("artist") and data.get("name"):
            data["artist"] = data.get("name")

        try:
            from PIL import Image
            image.seek(0)
            with Image.open(image) as img:
                data["width"], data["height"] = img.size
            image.seek(0)
        except Exception:
            data.setdefault("width", 0)
            data.setdefault("height", 0)

        selected = []
        selected_raw = data.get("selected_genres")
        if isinstance(selected_raw, str) and selected_raw.strip():
            import json
            try:
                selected = json.loads(selected_raw)
            except Exception:
                selected = []
        else:
            selected = request.data.getlist("selected_genres")

        allowed = set(DB_KEYS) 
        selected = [s for s in selected if s in allowed]

        if hasattr(data, "setlist"):
            data.setlist("selected_genres", selected)
        else:
            data["selected_genres"] = selected
        data["genre_count"] = len(selected)

        predicted = []
        predicted_raw = data.get("predicted_genres")
        if isinstance(predicted_raw, str) and predicted_raw.strip():
            import json
            try:
                predicted = json.loads(predicted_raw)
            except Exception:
                predicted = []

        if not predicted and hasattr(request.data, "get"):
            predicted = request.data.get("predicted_genres") or []

        if isinstance(predicted, list):
            filtered = []
            for item in predicted:
                if not isinstance(item, dict):
                    continue
                genre = item.get("genre")
                if genre not in allowed:
                    continue
                try:
                    prob = float(item.get("prob", 0))
                except (TypeError, ValueError):
                    continue
                filtered.append({"genre": genre, "prob": prob})
            predicted = filtered
        else:
            predicted = []

        if not predicted:
            return Response(
                {"predicted_genres": "Predicted genres are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        max_prob = max((item.get("prob", 0) for item in predicted), default=0)
        low_confidence = max_prob < LOW_CONFIDENCE_THRESHOLD

        data.pop("genre", None)            
        data.pop("phash", None)            

        data["image"] = image

        serializer = self.get_serializer(data=data)
        serializer.is_valid(raise_exception=True)
        serializer.save(predicted_genres=predicted, low_confidence=low_confidence)

        return Response(serializer.data, status=status.HTTP_201_CREATED, headers=self.get_success_headers(serializer.data))



class ArtPieceView(generics.RetrieveAPIView):
    queryset = ArtPiece.objects.all()
    serializer_class = ArtPieceSerializer

    def get(self, request, pk):
        art = get_object_or_404(ArtPiece, pk=pk)
        serializer = self.get_serializer(art)
        return Response(serializer.data)


def classify_image(image_path: str):
    logger.info("Classifying image")
    from tensorflow import keras

    model = _load_model()
    height, width = model._target_size 

    img = keras.utils.load_img(image_path, target_size=(height, width))
    x = keras.utils.img_to_array(img).astype("float32")  # 0..255
    x = np.expand_dims(x, axis=0)

    proba = model.predict(x, verbose=0)[0]  

    if proba.shape[0] != len(DB_KEYS):
        raise ValueError(f"Model outputs {proba.shape[0]} classes, expected {len(DB_KEYS)}")

    top_idx = np.argsort(proba)[::-1][:5]
    return [{"genre": DB_KEYS[i], "prob": float(proba[i])} for i in top_idx]


@lru_cache(maxsize=1)
def _load_model():
    from tensorflow import keras

    print("Loading Keras model from %s", settings.KERAS_MODEL_PATH)
    model = keras.models.load_model(settings.KERAS_MODEL_PATH, compile=False)
    logger.info("Model loaded. input_shape=%s output_shape=%s", model.input_shape, model.output_shape)  # type: ignore[attr-defined]

    input_shape = model.input_shape 
    if isinstance(input_shape, list):
        input_shape = input_shape[0]

    if not (isinstance(input_shape, tuple) and len(input_shape) == 4):
        raise ValueError(f"Unexpected model input_shape: {input_shape}")

    if keras.backend.image_data_format() == "channels_first":
        height, width = input_shape[2], input_shape[3]
    else:
        height, width = input_shape[1], input_shape[2]

    if height is None or width is None:
        raise ValueError("Model input shape must define static height and width.")

    model._target_size = (int(height), int(width)) 
    return model
