from django.shortcuts import render, redirect
from django.contrib import messages
from .models import Asset
from .forms import AssetForm

def home(request):
	assets = Asset.objects.all().order_by('-created_at')

	context_data = {
		'page_title': 'Главная галерея',
		'models_count': len(assets),
		'assets': assets,
	}

	return render(request, 'gallery/index.html', context_data)

def about(request):
	return render(request, 'gallery/about.html')

def upload(request):
	saved = False
	if request.method == 'POST':
		form = AssetForm(request.POST, request.FILES)

		if form.is_valid():
			form.save()
			messages.success(request, "Файл успешно загружен!")
			saved = True
			return redirect('home')
	else:
		form = AssetForm()

	return render(request, 'gallery/upload.html', {'form': form, 'saved': saved})