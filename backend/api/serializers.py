from rest_framework import serializers
from django.contrib.auth.models import User

from .labels import DB_KEYS
from .models import ArtPiece

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username", "password"]
        extra_kwargs = {"password": {"write_only": True}}

    def create(self, validated_data):
        print(validated_data)
        user = User.objects.create_user(**validated_data)
        return user


class ArtPieceSerializer(serializers.ModelSerializer):
    selected_genres = serializers.ListField(
        child=serializers.ChoiceField(choices=DB_KEYS),
        allow_empty=False,
        required=True,
    )

    class Meta:
        model = ArtPiece
        fields = [
            "id",
            "filename",
            "title",
            "artist",
            "genre",             
            "predicted_genres",  
            "selected_genres",
            "low_confidence",
            "description",
            "phash",
            "width",
            "height",
            "genre_count",
            "image",
        ]
        read_only_fields = [
            "id",
            "genre",
            "predicted_genres",
            "low_confidence",
            "phash",
            "width",
            "height",
            "genre_count",
        ]


    def create(self, validated_data):
        selected_genres = validated_data.pop("selected_genres", [])
        validated_data["selected_genres"] = selected_genres
        if "genre_count" not in validated_data:
            validated_data["genre_count"] = len(selected_genres)
        return ArtPiece.objects.create(**validated_data)
