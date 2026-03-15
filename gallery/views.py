import base64
from datetime import timedelta as timedelta
from django.core.files.base import ContentFile
from django.shortcuts import render, redirect
from django.db.models import Q
from django.utils import timezone
from django.contrib import messages
from django.core.paginator import Paginator
from .models import Asset
from .forms import AssetForm

def home(request):
	search_query = request.GET.get('q', '')
	ordering = request.GET.get('ordering', 'new')
	period = request.GET.get('period', 'all')

	assets = Asset.objects.all()

	if search_query:
		assets = assets.filter(title__icontains=search_query)

	assets = order_assets(assets, ordering)
	assets = filter_assets_by_period(assets, period)

	paginator = Paginator(assets, 9)
	page_number = request.GET.get('page')
	page_obj = paginator.get_page(page_number)

	context_data = {
		'page_title': 'Главная галерея',
		'models_count': len(assets),
		'last_number': len(assets) % 10,
		'page_obj': page_obj,
	}

	return render(request, 'gallery/index.html', context_data)

def order_assets(assets, ordering):
	if ordering == 'new':
		assets = assets.order_by('-created_at')
	elif ordering == 'old':
		assets = assets.order_by('created_at')
	elif ordering == 'alphabet':
		assets = assets.order_by('title')
	else:
		assets = assets.order_by('-title')

	return assets

def filter_assets_by_period(assets, period):
	if period == 'today':
		assets = assets.filter(created_at__gte=timezone.now() - timedelta(days=1))
	elif period == 'week':
		assets = assets.filter(created_at__gte=timezone.now() - timedelta(days=7))
	elif period == 'month':
		assets = assets.filter(created_at__gte=timezone.now() - timedelta(days=30))

	return assets

def about(request):
	return render(request, 'gallery/about.html')

def upload(request):
	saved = False
	if request.method == 'POST':
		form = AssetForm(request.POST, request.FILES)

		if form.is_valid():
			new_asset = form.save(commit=False)
			image_preview_data = request.POST.get('image-data')

			if image_preview_data:
				format, imgstr = image_preview_data.split(';base64,')
				ext = format.split('/')[-1]
				data = base64.b64decode(imgstr)
				file_name = f"{new_asset.title}_thumb.{ext}"
				new_asset.preview_image.save(file_name, ContentFile(data), save=False)

			new_asset.save()

			messages.success(request, "Файл успешно загружен!")
			saved = True

			return redirect('home')
	else:
		form = AssetForm()

	return render(request, 'gallery/upload.html', {'form': form, 'saved': saved})