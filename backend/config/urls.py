from django.contrib import admin
from django.urls import include, path, re_path

from apology.views import spa

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("apology.urls")),
    # Everything else is handled by the React app.
    re_path(r"^(?!api/|admin/|static/).*$", spa),
]
