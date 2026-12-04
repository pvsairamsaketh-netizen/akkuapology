from django.db import models


class Response(models.Model):
    """Every answer Akku gives on the site (forgive yes, promise accepted, ...)."""

    answer = models.CharField(max_length=50)
    no_attempts = models.PositiveIntegerField(default=0)
    note = models.TextField(blank=True)
    user_agent = models.CharField(max_length=300, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.answer} @ {self.created_at:%d %b %Y %H:%M}"
