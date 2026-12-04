from django.contrib import admin

from .models import Response


@admin.register(Response)
class ResponseAdmin(admin.ModelAdmin):
    list_display = ("answer", "no_attempts", "created_at", "user_agent")
    list_filter = ("answer",)
    readonly_fields = ("answer", "no_attempts", "note", "user_agent", "created_at")
