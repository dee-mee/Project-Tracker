# Project Tracker
**Django + React + MongoDB — self-hosted, Docker-ready**

Track tasks across multiple projects. Built to last. Works with your existing local MongoDB.

---
<img width="1324" height="656" alt="image" src="https://github.com/user-attachments/assets/06fbac4a-7961-4483-bc3b-dc5024874112" />

<img width="1324" height="656" alt="image" src="https://github.com/user-attachments/assets/9307360b-1c51-4c57-9e10-56985ccd6863" />

<img width="1324" height="656" alt="image" src="https://github.com/user-attachments/assets/5456b5ac-71ff-4a27-b947-1c816ba6933a" />


## Quick Start (Docker — recommended)

```bash
# 1. Clone / extract this folder
cd tracker

# 2. Start everything (builds images, starts containers)
docker compose up --build

# 3. Open http://localhost:3000
```

That's it. The tracker opens in your browser.  
MongoDB data persists in a Docker volume between restarts.

---

## Use Your Existing Local MongoDB Instead

If you already have MongoDB running locally (e.g. with MongoDB Compass), edit `docker-compose.yml`:

**Step 1 — Remove the `mongo:` service block** from docker-compose.yml  
**Step 2 — Change the backend MONGO_URI:**
```yaml
backend:
  environment:
    MONGO_URI: "mongodb://host.docker.internal:27017"  # connects to your local Mongo
    MONGO_DB: "project_tracker"
```

Then:
```bash
docker compose up --build backend frontend
```

Your data will go into the `project_tracker` database on your local MongoDB — visible in Compass immediately.

---

## Load SMWCS Roadmap Data

To pre-load the full SMWCS software roadmap (141 tasks across 4 phases):

```bash
# While containers are running:
docker exec tracker_backend python seed_smwcs.py

# OR if running locally without Docker:
cd backend
MONGO_URI=mongodb://localhost:27017 python seed_smwcs.py
```

---

## Run Without Docker (local dev)

### Backend
```bash
cd backend
pip install -r requirements.txt
MONGO_URI=mongodb://localhost:27017 MONGO_DB=project_tracker python manage.py runserver 8000
```

### Frontend
```bash
cd frontend
npm install
REACT_APP_API_URL=http://localhost:8000 npm start
# Opens http://localhost:3000
```

---

## MongoDB Compass

Connect Compass to: `mongodb://localhost:27017`  
Database: **project_tracker**  
Collections:
- `projects` — one doc per project
- `phases` — sections/phases per project
- `tasks` — individual tasks (done, tag, phase, order)

---

## Features

- **Multiple projects** — each with its own colour, icon, sections, and tasks
- **Mark complete** — click the checkbox, date is recorded automatically  
- **Phases/sections** — organise tasks into collapsible accordion sections
- **Tags** — colour-coded team tags (core, AI/ML, IoT, frontend, DevOps)
- **Progress tracking** — live % per phase and overall, progress bar
- **Filters** — view All / Pending / Completed tasks
- **Persistent** — all data in MongoDB, survives restarts
- **Future projects** — create unlimited new projects with the same tracker

---

## Project Structure

```
tracker/
  backend/
    core/           Django project (settings, urls, mongo.py)
    projects/       Projects API (CRUD + stats)
    tasks/          Tasks + Phases API
    Dockerfile
    requirements.txt
  frontend/
    src/
      components/   Sidebar, ProjectModal, TaskModal, PhaseModal
      pages/        HomePage, ProjectPage
      api.js        API client
      App.js        Root app
      index.css     All styles
    Dockerfile
    nginx.conf
  docker-compose.yml
  README.md
```

---

## Ports

| Service   | Port | URL |
|-----------|------|-----|
| Frontend  | 3000 | http://localhost:3000 |
| Backend   | 8000 | http://localhost:8000/api/ |
| MongoDB   | 27017| mongodb://localhost:27017 |

---

## Stop / Restart

```bash
docker compose down        # stop (data preserved)
docker compose down -v     # stop AND delete MongoDB data
docker compose up          # restart (no rebuild)
docker compose up --build  # restart with rebuild
```
