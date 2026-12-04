# For Akku 💌

An apology experience in five acts:
1. **Sky** – connect the stars to draw a heart; her name forms out of thousands of particles.
2. **The Story of Bubu & Dudu** – a cinematic storybook (letterbox, chapter title cards, word-by-word
   narration) where she makes Dudu jump, wipes Bubu's tears and holds to make them hug.
3. **Letter** – wax seal cracks, paper unfolds in 3D, the apology hand-writes itself; the "No" button runs away.
4. **Surprise** – gift box → photos fly into a glowing heart → 3D photo ring → hold-to-accept promise.
5. **Finale** – fireworks + "I love you, Akku" written in particles.

- **frontend/** – React + Vite + framer-motion
- **backend/** – Django (serves the API, the photos, and the built React app; logs her answers in the admin)
- **content/apology.json** – every word on the site (letter, story chapters, promise, photo captions). Edit this.

## Run locally

```bash
# backend (port 8001)
cd backend
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
.venv/bin/python manage.py migrate
.venv/bin/python manage.py createsuperuser   # to see her answers at /admin
.venv/bin/python manage.py runserver 127.0.0.1:8001

# frontend (port 3000, proxies /api to the backend)
cd frontend
npm install
npm run dev
```

Open http://localhost:3000. Jump to a step with `?stage=story|loading|letter|surprise`.

## Customise

- **Photos:** drop images into `backend/apology/static/apology/photos/` (sorted by name).
- **Background music (optional):** add `backend/apology/static/apology/music.mp3`. A ♪ button appears.

## Production (single server)

```bash
cd frontend && npm install && npm run build
cd ../backend && pip install -r requirements.txt && python manage.py migrate && python manage.py collectstatic --noinput
DJANGO_DEBUG=0 DJANGO_SECRET_KEY=... DJANGO_ALLOWED_HOSTS=yourdomain gunicorn config.wsgi
```
Django serves the React build at `/`.
