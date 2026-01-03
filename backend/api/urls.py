from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import ArtPieceClassifyView, ArtPieceListView, ArtPieceUploadView, ArtPieceView

urlpatterns = [
    path("token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("artpieces/", ArtPieceListView.as_view()),
    path("artpieces/upload/", ArtPieceUploadView.as_view()),
    path("artpieces/classify/", ArtPieceClassifyView.as_view()), 
    path("artpieces/<int:pk>/", ArtPieceView.as_view()),
]
