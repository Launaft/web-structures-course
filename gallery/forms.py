import os
from django import forms
from .models import Asset
from django.core.exceptions import ValidationError

class AssetForm(forms.ModelForm):
	class Meta:
		model = Asset
		fields = ['title', 'file']
		widgets = {
			'title': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Введите название модели'}),
			'file': forms.FileInput(attrs={'class': 'form-control'})
		}

	def clean_file(self):
		file = self.cleaned_data['file']
		ext = os.path.splitext(file.name)[1].lower()
		valid_extensions = ['.glb', '.gltf']

		if ext not in valid_extensions:
			raise ValidationError('Неподдерживаемый формат файла! Файл должен иметь разрешение .glb или .gltf!')

		return file