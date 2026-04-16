# Pet Companion Playground (Express vs FastAPI + MongoDB + Docker)

This repository uses **one shared React frontend** to compare two backend implementations:

- **Express** (Node.js): `backend-express`
- **FastAPI** (Python): `backend-fastAPI`
- **Frontend** (React + Vite): `frontend`
- **Database**: MongoDB (started via Docker Compose)

You can use this project to demonstrate:

- How the **same features** look in Express vs FastAPI (routing, validation, error handling)
- FastAPI automatic documentation (`/docs`) and Pydantic validation
- Basic MongoDB CRUD (users, balance, pet state)

---

## Project structure

```text
.
├── backend-express/      # Node + Express + Mongoose
├── backend-fastAPI/      # Python + FastAPI + PyMongo
├── frontend/             # React + Vite (connects to one backend at a time)
├── docker-compose.yml    # Mongo + both backends + frontend (dev server)
├── .gitignore
└── README.md
```

---

## Run (recommended: Docker Compose)

### Prerequisites

- Install Docker Desktop (or Docker Engine)
- (Optional) If you want to run `frontend/` or `backend-express/` locally without Docker: Node.js **20+** is recommended

### Start (frontend defaults to FastAPI on 8000)

From the project root:

```bash
docker compose up --build
```

Then open:

- Frontend: `http://localhost:5173`
- FastAPI docs: `http://localhost:8000/docs`
- Express (if you switch to Express): `http://localhost:3000`

> Note: `docker-compose.yml` starts both backends, but the **frontend can talk to only one backend at a time**, controlled by `VITE_API_BASE_URL` (see the next section).

---

## Switch which backend the frontend uses

The frontend uses `VITE_API_BASE_URL` to decide where requests go:

- **FastAPI**：`http://localhost:8000`
- **Express**：`http://localhost:3000`

One-line summary: **when running the frontend locally, changing `VITE_API_BASE_URL` in `frontend/.env` switches the backend** (restart `npm run dev` after editing).

### Switch in Docker Compose

Edit `frontend.environment` in `docker-compose.yml`:

```yml
VITE_API_BASE_URL=http://localhost:3000
```

Then restart containers (simple approach):

```bash
docker compose up --build
```

### Switch when running the frontend locally (not in a container)

Copy and edit:

```bash
cd frontend
cp .env.example .env
```

Set `frontend/.env` to the port you want (8000 or 3000). After changing it, **restart** `npm run dev`.

---

## Local development without Docker (optional)

You can also run only MongoDB via Docker, then start the backend/frontend locally:

### 1) Start MongoDB

```bash
docker compose up mongo
```

### 2) Start FastAPI (local)

```bash
python3 -m pip install -r backend-fastAPI/requirements.txt
export MONGO_URI="mongodb://localhost:27017/pet_app"
cd backend-fastAPI
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

### 3) Start Express (local)

```bash
cd backend-express
npm install
export MONGO_URI="mongodb://localhost:27017/pet_app"
npm run dev
```

### 4) Start frontend (local)

```bash
cd frontend
npm install
npm run dev
```

---

## Demo flow (frontend)

1. Open the frontend (`http://localhost:5173`)
2. Click `Login` (top-right) → `Register` to create an account
3. After registering/logging in, click `Rename` to set a pet name
4. Right-click the pet and choose `Sing / Dance / Cry / Play / Greet`
5. Each action persists state and increments balance by `+1`

---

## Code guide (where to look)

- **FastAPI entry**: [`backend-fastAPI/main.py`](backend-fastAPI/main.py)
  - Highlights: Pydantic `BaseModel`, `Literal` state constraints, `/docs`
- **Express entry**: [`backend-express/server.js`](backend-express/server.js)
  - Highlights: manual payload validation, Mongoose schema, same route set
- **Frontend main logic**: [`frontend/src/App.jsx`](frontend/src/App.jsx)
  - Highlights: `import.meta.env.VITE_API_BASE_URL`, login/rename, right-click action menu, backend API calls

---

## GitHub submission: what to commit vs not commit

### Must commit (should be in the repo)

- Source code: `backend-express/`, `backend-fastAPI/`, `frontend/src/`
- Config and docs: `docker-compose.yml`, `Dockerfile`, `package.json`, `requirements.txt`, `README.md`
- **Example env files**: e.g. `frontend/.env.example`

### Do NOT commit (penalty / risk)

- `node_modules/` (explicitly required by the course)
- Frontend build output: `dist/`, `build/`, `.vite/`
- Python cache: `__pycache__/`, `*.pyc`
- Any local secrets/config: `.env`, `.env.*`, private key files (`*.pem` / `*.key`, etc.)
- IDE/system files: `.idea/`, `.vscode/`, `.DS_Store`

These are already covered by the root `.gitignore` (you can also run `git status` to double-check).

---

## Troubleshooting

### 1) `ERR_CONNECTION_REFUSED`

- Check whether the backend is running
- Check whether the frontend is pointing to the correct port (8000 / 3000)

### 2) Changed `.env` but requests still go to the old address

- Vite needs a restart: stop `npm run dev` and start it again

