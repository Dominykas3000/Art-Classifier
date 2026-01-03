from django.db import models
import uuid

class Genre(models.TextChoices):
    ABSTRACT_EXPRESSIONISM      = "abstract_expressionism", "Abstract Expressionism"
    ART_NOUVEAU_MODERN          = "art_nouveau_modern", "Art Nouveau (Modern)"
    BAROQUE                     = "baroque", "Baroque"
    COLOR_FIELD_PAINTING        = "color_field_painting", "Color Field Painting"
    CUBISM                      = "cubism", "Cubism"
    EARLY_RENAISSANCE           = "early_renaissance", "Early Renaissance"
    EXPRESSIONISM               = "expressionism", "Expressionism"
    FAUVISM                     = "fauvism", "Fauvism"
    HIGH_RENAISSANCE            = "high_renaissance", "High Renaissance"
    IMPRESSIONISM               = "impressionism", "Impressionism"
    MANNERISM_LATE_RENAISSANCE  = "mannerism_late_renaissance", "Mannerism (Late Renaissance)"
    MINIMALISM                  = "minimalism", "Minimalism"
    NAIVE_ART_PRIMITIVISM       = "naive_art_primitivism", "Naïve Art (Primitivism)"
    NORTHERN_RENAISSANCE        = "northern_renaissance", "Northern Renaissance"
    POP_ART                     = "pop_art", "Pop Art"
    POST_IMPRESSIONISM          = "post_impressionism", "Post-Impressionism"
    REALISM                     = "realism", "Realism"
    ROCOCO                      = "rococo", "Rococo"
    ROMANTICISM                 = "romanticism", "Romanticism"
    SYMBOLISM                   = "symbolism", "Symbolism"
    UKIYO_E                     = "ukiyo_e", "Ukiyo-e"



def generate_phash() -> str:
    return str(uuid.uuid4())


class ArtPiece(models.Model):
    filename = models.TextField()
    title = models.CharField(max_length=255, blank=True, default="")
    artist = models.CharField(max_length=255)
    genre = models.CharField(
      max_length=64,
      choices=Genre.choices,
      blank=True,
      default="",
    )
    predicted_genres = models.JSONField(default=list, blank=True)
    selected_genres = models.JSONField(default=list, blank=True)
    low_confidence = models.BooleanField(default=False)
    description = models.TextField()
    phash = models.CharField(max_length=255, unique=True, default=generate_phash)
    width = models.IntegerField(default=0)
    height = models.IntegerField(default=0)
    genre_count = models.IntegerField(default=0)
    image = models.ImageField(upload_to="artpieces/", blank=True, null=True)
