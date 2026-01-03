import os
import pandas as pd
from django.core.management.base import BaseCommand
from api.models import ArtPiece
from django.db import IntegrityError
from django.conf import settings

class Command(BaseCommand):
  help = 'Import data from CSV file into the ArtPiece model'
  def handle(self, *args, **kwargs):
    dataDir = os.path.join(settings.BASE_DIR, 'data')
    csvFilePath = os.path.join(dataDir, 'classes.csv')

    try:
      df = pd.read_csv(csvFilePath)
      self.stdout.write(self.style.SUCCESS(f"Found CSV file at {csvFilePath}"))
    except FileNotFoundError:
      self.stdout.write(self.style.ERROR(f"File not found: {csvFilePath}"))
      return
    
    for index, row in df.iterrows():
      try:
        art_piece = ArtPiece(
          filename=row['filename'],
          artist=row['artist'],
          genre=row['genre'],
          description=row['description'],
          phash=row['phash'],
          width=row['width'],
          height=row['height'],
          genre_count=row['genre_count'],
          subset=row['subset']
        )
        art_piece.save()
        self.stdout.write(self.style.SUCCESS(f"Successfully imported: {index} {row['filename']}"))
      except IntegrityError as e:
        self.stdout.write(self.style.WARNING(f"Skipping duplicate entry: {index} {row['filename']} - {e}"))
      except Exception as e:
        self.stdout.write(self.style.ERROR(f"Error importing {index} {row['filename']}: {e}"))
