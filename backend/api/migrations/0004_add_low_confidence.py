from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("api", "0003_add_title"),
    ]

    operations = [
        migrations.AddField(
            model_name="artpiece",
            name="low_confidence",
            field=models.BooleanField(default=False),
        ),
    ]
