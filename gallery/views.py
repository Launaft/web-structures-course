from django.shortcuts import render

def home(request):
	fake_database = [
		{'id': 0, 'name': 'Sci-Fi Helmet', 'file_size': '15MB'},
		{'id': 1, 'name': 'Old Chair', 'file_size': '2MB'},
		{'id': 2, 'name': 'Cyber Truck', 'file_size': '10MB'},
		{'id': 3, 'name': 'Haunted House', 'file_size': '24MB'},
	]

	context_data = {
		'page_title': 'Главная галерея',
		'models_count': 4,
		'assets': fake_database,
	}

	return render(request, 'gallery/index.html', context_data)

def about(request):
	return render(request, 'gallery/about.html')