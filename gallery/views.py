from django.shortcuts import render
from django.http import HttpResponse

def home(request):
	return HttpResponse("<h1>Добро пожаловать в 3D хранилище</h1><p>Система работает.</p>")

def about(request):
	return HttpResponse("<h1>О сайте</h1><p>Курс Web Структуры.</p>")