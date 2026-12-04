from django.urls import path

from . import views

urlpatterns = [
    path("content/", views.content, name="content"),
    path("respond/", views.respond, name="respond"),
    path("health/", views.health, name="health"),
]
