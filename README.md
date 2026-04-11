# Pet Companion Playground

This project is a small interactive pet game built to compare **two backend implementations** with the **same React frontend**:

- `backend-fastAPI`: FastAPI + Python
- `backend-express`: Express + Node.js
- `frontend`: React + Vite

The app allows a user to:

- register and log in
- rename the pet
- right-click the pet to trigger actions such as sing, dance, cry, play, and greet
- increase the account balance by `$1` after each play action

The FastAPI version is designed to demonstrate:

- automatic API documentation at `/docs`
- built-in data validation with Pydantic
- less manual handling for request validation and business logic
- better developer experience when building the same feature set

## 1. Project Structure

```text
732-project-python/
├── backend-express/
│   ├── package.json
│   └── server.js
├── backend-fastAPI/
│   └── main.py
├── frontend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── App.jsx
│       ├── App.css
│       └── index.css
├── .gitignore
├── README.md
└── requirements.txt
```

## 2. What You Need Before Running

Please install these first:

- `Python 3.10` or newer
- `Node.js 18` or newer
- `npm`

You do **not** need MongoDB for the current version.

Both backends currently use an **in-memory store**, which means:

- the app is easy to run on another machine
- no database setup is required
- user accounts and balances reset when the backend restarts

## 3. Important Idea: The Frontend Can Only Talk To One Backend At A Time

The frontend reads the backend URL from:

- `frontend/.env`

The key is:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

or

```env
VITE_API_BASE_URL=http://127.0.0.1:3000
```

Use:

- `8000` for FastAPI
- `3000` for Express

If you change `frontend/.env`, you must **stop and restart** the frontend dev server.

## 4. First-Time Setup

If you have just pulled the repository, start here.

### 4.1 Frontend Setup

Open a terminal and run:

```bash
cd frontend
npm install
```

### 4.2 FastAPI Backend Setup

From the project root, run:

```bash
python3 -m pip install -r requirements.txt
```

### 4.3 Express Backend Setup

Open another terminal and run:

```bash
cd backend-express
npm install
```

## 5. How To Run The Project With FastAPI

This is the recommended version if you want to demonstrate FastAPI features such as `/docs` and Pydantic validation.

### Step 1: Configure the frontend to use FastAPI

Create or edit:

- `frontend/.env`

Write:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

You can also copy the example file first:

```bash
cd frontend
cp .env.example .env
```

Then edit `.env` so it points to port `8000`.

### Step 2: Start the FastAPI backend

From the project root:

```bash
cd backend-fastAPI
python3 -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

If the backend starts correctly, you should see output similar to:

```text
Uvicorn running on http://127.0.0.1:8000
```

### Step 3: Start the frontend

In a second terminal:

```bash
cd frontend
npm run dev
```

Vite will print a local URL, usually something like:

```text
http://localhost:5173
```

Open that URL in your browser.

### Step 4: Optional FastAPI docs page

Open:

- [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

This page is useful for demonstrating FastAPI automatic API documentation and validation behavior.

## 6. How To Run The Project With Express

Use this version if you want to compare Express with FastAPI.

### Step 1: Configure the frontend to use Express

Edit:

- `frontend/.env`

Write:

```env
VITE_API_BASE_URL=http://127.0.0.1:3000
```

### Step 2: Start the Express backend

In a terminal:

```bash
cd backend-express
npm run dev
```

If the backend starts correctly, you should see:

```text
Express running on http://127.0.0.1:3000
```

### Step 3: Start the frontend

In another terminal:

```bash
cd frontend
npm run dev
```

Open the local Vite URL shown in the terminal.

## 7. How To Switch Between FastAPI And Express

Only one file needs to be changed:

- `frontend/.env`

Use one of these values:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

or

```env
VITE_API_BASE_URL=http://127.0.0.1:3000
```

After changing it:

1. stop the frontend dev server with `Ctrl + C`
2. run `npm run dev` again
3. refresh the browser

## 8. How To Use The App

Once both frontend and backend are running:

1. open the frontend page in your browser
2. click `Login` in the top-right card if you are not logged in
3. choose `Register` to create a new account
4. log in with the same username and password
5. click `Rename` after logging in
6. enter a pet name
7. save the pet name
8. right-click the pet to open the action menu
9. choose actions such as `Sing`, `Dance`, `Cry`, `Play`, or `Greet`
10. watch the pet state change and the balance increase

## 9. Codebase Guide

This section is meant to help another student understand where the main logic lives.

### 9.1 FastAPI Backend

Main file:

- [backend-fastAPI/main.py](/Users/liuhanyu/PycharmProjects/732-project-python/backend-fastAPI/main.py)

Important parts:

- `AuthPayload`: request model for register/login
- `PetActionPayload`: request model for pet actions
- `pet_name_must_be_text`: custom validator that rejects numeric-only pet names
- `/auth/register`: create account
- `/auth/login`: log in
- `/users/{username}`: load current user profile
- `/pet/action`: update pet state, save pet name, and add `$1` balance

Why this file matters:

- It shows FastAPI automatic validation through `BaseModel`
- It shows custom validation with `field_validator`
- It keeps request structure and business logic relatively clean

### 9.2 Express Backend

Main file:

- [backend-express/server.js](/Users/liuhanyu/PycharmProjects/732-project-python/backend-express/server.js)

Important parts:

- `validateAuthPayload`: manual validation for login/register
- `validatePetActionPayload`: manual validation for pet actions
- `/auth/register`: create account
- `/auth/login`: log in
- `/users/:username`: load current user profile
- `/pet/action`: update pet state, save pet name, and add `$1` balance

Why this file matters:

- It implements the same feature set as FastAPI
- It provides a comparison point for how much validation is written manually in Express

### 9.3 Frontend

Main files:

- [frontend/src/App.jsx](/Users/liuhanyu/PycharmProjects/732-project-python/frontend/src/App.jsx)
- [frontend/src/App.css](/Users/liuhanyu/PycharmProjects/732-project-python/frontend/src/App.css)
- [frontend/src/index.css](/Users/liuhanyu/PycharmProjects/732-project-python/frontend/src/index.css)

Important frontend responsibilities:

- choosing the backend via `VITE_API_BASE_URL`
- storing the current username in `localStorage`
- showing login and rename panels
- calling `/auth/register`, `/auth/login`, `/users/:username`, and `/pet/action`
- updating displayed balance, pet name, and pet animation

## 10. Common Problems And Fixes

### Problem: `ERR_CONNECTION_REFUSED`

Meaning:

- the frontend is trying to contact a backend that is not running

How to fix:

- check whether FastAPI or Express is running
- check `frontend/.env`
- make sure the port matches the backend:
  - FastAPI = `8000`
  - Express = `3000`

### Problem: frontend still talks to the wrong port after changing `.env`

Meaning:

- Vite is still using the old environment value

How to fix:

1. stop the frontend dev server
2. restart it with `npm run dev`
3. refresh the browser

### Problem: `ENOSPC: no space left on device`

Meaning:

- your computer has run out of free disk space

How to fix:

- free disk space
- remove temporary build/cache folders if needed
- restart the frontend after space is available

### Problem: the pet action menu opens but the action seems not to work

Possible cause:

- you are not logged in
- the pet has not been named yet

How to fix:

1. log in
2. click `Rename`
3. save a valid pet name
4. try the right-click actions again

### Problem: a pet name like `12345` fails

This is expected behavior.

Why:

- the FastAPI and Express versions both reject numeric-only pet names
- this is part of the built-in/manual validation demonstration

## 11. Files That Should Not Be Committed

This repository should **not** include:

- `node_modules/`
- `dist/`
- `__pycache__/`
- local `.env` files
- editor/system files such as `.idea/` and `.DS_Store`

These are already covered by `.gitignore`.

## 12. Privacy / Sensitive Data Check

I checked this project folder for obvious secrets and private credentials.

I did **not** find:

- API keys
- auth tokens
- certificates
- private key files
- password files

Local-only configuration:

- `frontend/.env`

This file should stay local and should not be committed to GitHub.

## 13. Suggested Quick Start For A Marker

If you only want the fastest way to test the project, use this:

### Quick Start With FastAPI

Terminal 1:

```bash
cd backend-fastAPI
python3 -m pip install -r ../requirements.txt
python3 -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Terminal 2:

```bash
cd frontend
cp .env.example .env
```

Edit `frontend/.env` so it contains:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Then run:

```bash
npm install
npm run dev
```

Open the local frontend URL from the Vite terminal.

## 14. Notes For Assessment

- This project is intentionally simple and beginner-friendly.
- The FastAPI and Express backends were built to support feature comparison.
- The FastAPI version is especially useful for demonstrating documentation, validation, and cleaner request handling.
