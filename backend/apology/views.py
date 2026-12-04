import json
import re
from pathlib import Path

from django.conf import settings
from django.http import HttpResponse, JsonResponse
from django.shortcuts import render
from django.template import TemplateDoesNotExist
from django.templatetags.static import static
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_GET, require_POST

from .models import Response

APP_STATIC = Path(__file__).resolve().parent / "static" / "apology"
PHOTO_DIR = APP_STATIC / "photos"
IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".gif"}


def _natural_key(path: Path):
    return [int(t) if t.isdigit() else t.lower() for t in re.split(r"(\d+)", path.name)]


def _load_content() -> dict:
    return json.loads(Path(settings.CONTENT_FILE).read_text(encoding="utf-8"))


@require_GET
def content(request):
    data = _load_content()

    captions = data.get("photoCaptions", [])
    photos = []
    if PHOTO_DIR.exists():
        files = sorted((p for p in PHOTO_DIR.iterdir() if p.suffix.lower() in IMAGE_EXTS), key=_natural_key)
        for i, p in enumerate(files):
            photos.append({
                "url": static(f"apology/photos/{p.name}"),
                "caption": captions[i] if i < len(captions) else "",
            })
    data["photos"] = photos

    music = APP_STATIC / "music.mp3"
    data["music"] = static("apology/music.mp3") if music.exists() else None
    return JsonResponse(data)


@csrf_exempt
@require_POST
def respond(request):
    try:
        payload = json.loads(request.body or "{}")
    except json.JSONDecodeError:
        return JsonResponse({"ok": False, "error": "invalid json"}, status=400)

    answer = str(payload.get("answer", "")).strip()[:50]
    if not answer:
        return JsonResponse({"ok": False, "error": "answer required"}, status=400)
    try:
        no_attempts = max(0, min(int(payload.get("noAttempts", 0)), 100000))
    except (TypeError, ValueError):
        no_attempts = 0

    Response.objects.create(
        answer=answer,
        no_attempts=no_attempts,
        note=str(payload.get("note", ""))[:2000],
        user_agent=request.META.get("HTTP_USER_AGENT", "")[:300],
    )
    return JsonResponse({"ok": True})


@require_GET
def health(request):
    return JsonResponse({"ok": True})


def spa(request):
    try:
        return render(request, "index.html")
    except TemplateDoesNotExist:
        return HttpResponse(
            "<h2>Frontend not built yet 💌</h2><p>Run <code>cd frontend && npm install && npm run build</code>, "
            "or use the dev server at <a href='http://localhost:3000'>localhost:3000</a>.</p>"
        )
