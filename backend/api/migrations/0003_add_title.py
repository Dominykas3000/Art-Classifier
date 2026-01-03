from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("api", "0002_add_selected_genres"),
    ]

    operations = [
        migrations.AddField(
            model_name="artpiece",
            name="title",
            field=models.CharField(blank=True, default="", max_length=255),
        ),
    ]
