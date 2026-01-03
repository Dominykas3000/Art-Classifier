from django.contrib import admin
from .models import ArtPiece

@admin.register(ArtPiece)
class ArtPieceAdmin(admin.ModelAdmin):
    list_display = ("filename", "title", "artist", "low_confidence", "genre_count", "selected_genres")
    search_fields = ("filename", "title", "artist")
    list_filter = ("artist",)
    list_per_page = 50
