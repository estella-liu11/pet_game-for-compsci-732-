import hashlib
from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator


users_store: dict[str, dict] = {}


app = FastAPI(
    title="FastAPI Pet Companion Demo",
    description=(
        "A small demo that highlights FastAPI automatic docs, "
        "Pydantic validation, and cleaner complex logic handling."
    ),
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class AuthPayload(BaseModel):
    username: str = Field(..., min_length=2, max_length=20)
    password: str = Field(..., min_length=4, max_length=32)

    @field_validator("username")
    @classmethod
    def username_cannot_be_blank(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Username cannot be blank.")
        return cleaned


class PetActionPayload(BaseModel):
    username: str = Field(..., min_length=2, max_length=20)
    pet_name: str = Field(..., min_length=1, max_length=24)
    state: Literal["standing", "moving", "singing", "dancing", "crying", "cute-dog", "greeting"]

    @field_validator("username", "pet_name")
    @classmethod
    def strip_text(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Value cannot be blank.")
        return cleaned

    @field_validator("pet_name")
    @classmethod
    def pet_name_must_be_text(cls, value: str) -> str:
        if value.isdigit():
            raise ValueError("Pet name must be a string, not only numbers.")
        return value


class UserProfile(BaseModel):
    username: str
    balance: int
    pet_name: str
    state: str


def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()


def serialize_user(user: dict) -> UserProfile:
    return UserProfile(
        username=user["username"],
        balance=user.get("balance", 0),
        pet_name=user.get("pet_name", ""),
        state=user.get("state", "standing"),
    )


def load_user_or_404(username: str) -> dict:
    user = users_store.get(username)
    if user is None:
        raise HTTPException(status_code=404, detail="User not found. Please register first.")
    return user


def apply_pet_action(payload: PetActionPayload) -> UserProfile:
    user = load_user_or_404(payload.username)
    user["pet_name"] = payload.pet_name
    user["state"] = payload.state
    user["balance"] = user.get("balance", 0) + 1
    return serialize_user(user)


@app.get("/")
def read_root():
    return {
        "message": "FastAPI backend is running.",
        "storage": "in-memory demo store",
        "docs": "/docs",
        "highlights": [
            "Automatic API documentation",
            "Built-in data validation with Pydantic",
            "Less manual handling for complex logic",
            "Better developer experience for complex logic",
        ],
    }


@app.post("/auth/register", response_model=UserProfile)
def register(payload: AuthPayload):
    if payload.username in users_store:
        raise HTTPException(status_code=409, detail="Username already exists.")

    user = {
        "username": payload.username,
        "password_hash": hash_password(payload.password),
        "balance": 0,
        "pet_name": "",
        "state": "standing",
    }
    users_store[payload.username] = user
    return serialize_user(user)


@app.post("/auth/login", response_model=UserProfile)
def login(payload: AuthPayload):
    user = load_user_or_404(payload.username)
    if user["password_hash"] != hash_password(payload.password):
        raise HTTPException(status_code=401, detail="Incorrect password.")
    return serialize_user(user)


@app.get("/users/{username}", response_model=UserProfile)
def get_user_profile(username: str):
    user = load_user_or_404(username.strip())
    return serialize_user(user)


@app.get("/pet")
def get_pet(username: str):
    user = load_user_or_404(username.strip())
    return {"state": user.get("state", "standing"), "pet_name": user.get("pet_name", "")}


@app.post("/pet/action", response_model=UserProfile)
def set_pet_action(payload: PetActionPayload):
    return apply_pet_action(payload)
