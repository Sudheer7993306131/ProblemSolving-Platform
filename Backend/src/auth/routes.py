from fastapi import APIRouter, HTTPException, status, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from datetime import datetime, timedelta
from jwt import PyJWTError,ExpiredSignatureError
import jwt
from bson import ObjectId
import bcrypt
from src.config.db import db
from src.models import UserRegister, UserLogin
import os
from dotenv import load_dotenv

# Load env variables
load_dotenv()
JWT_SECRET = os.getenv("SECRET_KEY", "supersecretkey")
JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", 60))

router = APIRouter(prefix="/auth", tags=["Auth"])
users_collection = db["users"]

# HTTP Bearer security
security = HTTPBearer()

# Helper: create JWT with expiration
def create_jwt_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": int(expire.timestamp())})  # ✅ Only timestamp
    return jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)


# ✅ Get current user from JWT
async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    print("Token received:", token)
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        print("Payload decoded:", payload)
        return payload['user_id']
    except ExpiredSignatureError:
        print("JWT error: Token has expired")
        raise HTTPException(status_code=401, detail="Token has expired")
    except PyJWTError as e:
        print("JWT error:", e)
        raise HTTPException(status_code=401, detail="Invalid token")
    

@router.post("/register")
async def register(user: UserRegister):
    user_dict = user.dict()
    user_dict["email"] = user_dict["email"].lower()

    existing_user = await users_collection.find_one({"email": user_dict["email"]})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    salt = bcrypt.gensalt()
    user_dict["password"] = bcrypt.hashpw(
        user_dict["password"].encode(), salt
    ).decode()

    result = await users_collection.insert_one(user_dict)
    inserted_user = await users_collection.find_one({"_id": result.inserted_id})

    token = create_jwt_token({"user_id": str(inserted_user["_id"])})

    return {
        "message": "User registered successfully",
        "access_token": token,
        "token_type": "bearer",
    }


@router.post("/login")
async def login(user: UserLogin):
    db_user = await users_collection.find_one({"email": user.email.lower()})
    if not db_user:
        raise HTTPException(status_code=400, detail="Invalid credentials")

    if not bcrypt.checkpw(
        user.password.encode(), db_user["password"].encode()
    ):
        raise HTTPException(status_code=400, detail="Invalid credentials")

    token = create_jwt_token({"user_id": str(db_user["_id"])})

    return {
        "access_token": token,
        "token_type": "bearer",
    }

@router.get("/profile")
async def user_profile(user_id: str = Depends(get_current_user)):
    if not ObjectId.is_valid(user_id):
        raise HTTPException(status_code=400, detail="Invalid user ID")

    user = await users_collection.find_one(
        {"_id": ObjectId(user_id)},
        {"password": 0}
    )

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user["_id"] = str(user["_id"])
    return user

