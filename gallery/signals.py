import os
from django.db.models.signals import post_delete
from django.dispatch import receiver
from .models import Asset

@receiver(post_delete, sender=Asset)
def on_delete(sender, instance, **kwargs):
	if instance.file:
		if os.path.isfile(instance.file.path):
			os.remove(instance.file.path)
			print(f"Файл {instance.file.name} удалён с диска.")

	if instance.preview_image:
		if os.path.isfile(instance.preview_image.path):
			os.remove(instance.preview_image.path)
			print(f"Превью {instance.file.name} удалено с диска.")