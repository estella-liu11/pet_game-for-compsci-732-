import os
import hashlib
from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator
from pymongo import MongoClient
from dotenv import load_dotenv

# Load .env
load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")

client = MongoClient(MONGO_URI)
db = client["pet_app"]
users_collection = db["users"]

app = FastAPI(
    title="FastAPI Pet Companion Demo",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------- Models ----------------

class AuthPayload(BaseModel):
    username: str = Field(..., min_length=2, max_length=20)
    password: str = Field(..., min_length=4, max_length=32)

    @field_validator("username")
    @classmethod
    def username_clean(cls, value: str):
        value = value.strip()
        if not value:
            raise ValueError("Username cannot be blank")
        return value


class PetActionPayload(BaseModel):
    username: str
    pet_name: str
    state: Literal["standing", "moving", "singing",
                   "dancing", "crying", "cute-dog", "greeting"]


class UserProfile(BaseModel):
    username: str
    balance: int
    pet_name: str
    state: str


# ---------------- Utils ----------------

def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()


def serialize_user(user):
    return UserProfile(
        username=user["username"],
        balance=user.get("balance", 0),
        pet_name=user.get("pet_name", ""),
        state=user.get("state", "standing"),
    )


def get_user_or_404(username: str):
    user = users_collection.find_one({"username": username})
    if not user:
        raise HTTPException(404, "User not found")
    return user


# ---------------- Routes ----------------

@app.get("/")
def root():
    return {"message": "FastAPI + MongoDB running 🚀"}


@app.post("/auth/register", response_model=UserProfile)
def register(payload: AuthPayload):
    if users_collection.find_one({"username": payload.username}):
        raise HTTPException(409, "Username exists")

    user = {
        "username": payload.username,
        "password_hash": hash_password(payload.password),
        "balance": 0,
        "pet_name": "",
        "state": "standing",
    }

    users_collection.insert_one(user)
    return serialize_user(user)


@app.post("/auth/login", response_model=UserProfile)
def login(payload: AuthPayload):
    user = get_user_or_404(payload.username)

    if user["password_hash"] != hash_password(payload.password):
        raise HTTPException(401, "Incorrect password")

    return serialize_user(user)


@app.get("/users/{username}", response_model=UserProfile)
def get_user(username: str):
    user = get_user_or_404(username.strip())
    return serialize_user(user)


@app.get("/pet")
def get_pet(username: str):
    user = get_user_or_404(username.strip())
    return {
        "state": user.get("state", "standing"),
        "pet_name": user.get("pet_name", "")
    }


@app.post("/pet/action", response_model=UserProfile)
def pet_action(payload: PetActionPayload):
    user = get_user_or_404(payload.username)

    users_collection.update_one(
        {"username": payload.username},
        {
            "$set": {
                "pet_name": payload.pet_name,
                "state": payload.state
            },
            "$inc": {"balance": 1}
        }
    )

    updated = get_user_or_404(payload.username)
    return serialize_user(updated)
