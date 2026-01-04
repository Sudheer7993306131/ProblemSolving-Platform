from fastapi import APIRouter, HTTPException, UploadFile, File, Form, Depends
from src.config.db import db
from src.models import DoubtResponse, AnswerCreate
from bson import ObjectId
from datetime import datetime
from typing import List, Optional
from src.config.cloudinary_config import upload_image
from src.auth.routes import get_current_user

router = APIRouter(prefix="/doubts", tags=["Doubts"])
collection = db["doubts"]
users_collection = db["users"]


@router.post("/", response_model=DoubtResponse)
async def create_doubt(
    title: str = Form(...),
    description: str = Form(...),
    difficulty: str = Form("normal"),
    image: Optional[UploadFile] = File(None),
    user_id: str = Depends(get_current_user)   # 🔐 from token
):
    image_url = None

    if image:
        file_bytes = await image.read()
        image_url = upload_image(file_bytes)

    data = {
        "title": title,
        "description": description,
        "user_id": user_id,
        "difficulty": difficulty,
        "image_url": image_url,
        "answers": [],
        "created_at": datetime.utcnow()
    }

    result = await collection.insert_one(data)
    data["_id"] = str(result.inserted_id)
    return data


@router.get("/", response_model=List[DoubtResponse])
async def get_all_doubts():
    doubts = await collection.find().sort("created_at", -1).to_list(100)
    formatted = [await format_doubt(d) for d in doubts]
    return formatted



@router.get("/user/me", response_model=List[DoubtResponse])
async def get_my_doubts(user_id: str = Depends(get_current_user)):
    doubts = await collection.find({"user_id": user_id}).sort("created_at", -1).to_list(100)
    formatted = [await format_doubt(d) for d in doubts]
    return formatted




@router.put("/{doubt_id}", response_model=DoubtResponse)
async def update_doubt(
    doubt_id: str,
    title: str = Form(...),
    description: str = Form(...),
    difficulty: str = Form("normal"),
    image: Optional[UploadFile] = File(None),
    user_id: str = Depends(get_current_user)   # 🔐 from token
):
    if not ObjectId.is_valid(doubt_id):
        raise HTTPException(400, "Invalid doubt ID")

    existing = await collection.find_one({"_id": ObjectId(doubt_id)})
    if not existing:
        raise HTTPException(404, "Doubt not found")

    if existing["user_id"] != user_id:
        raise HTTPException(403, "Not authorized to update this doubt")

    update_data = {
        "title": title,
        "description": description,
        "difficulty": difficulty
    }

    if image:
        file_bytes = await image.read()
        update_data["image_url"] = upload_image(file_bytes)

    await collection.update_one(
        {"_id": ObjectId(doubt_id)},
        {"$set": update_data}
    )

    updated = await collection.find_one({"_id": ObjectId(doubt_id)})
    updated["_id"] = str(updated["_id"])
    return updated

@router.post("/{doubt_id}/answer", response_model=DoubtResponse)
async def add_answer(
    doubt_id: str,
    answer: AnswerCreate,
    user_id: str = Depends(get_current_user)
):
    if not ObjectId.is_valid(doubt_id):
        raise HTTPException(status_code=400, detail="Invalid doubt ID format")

    answer_doc = {
        "answer_id": ObjectId(),
        "user_id": user_id,
        "content": answer.content,
        "created_at": datetime.utcnow()
    }

    result = await collection.update_one(
        {"_id": ObjectId(doubt_id)},
        {"$push": {"answers": answer_doc}}
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Doubt not found")

    updated_doubt = await collection.find_one({"_id": ObjectId(doubt_id)})
    return await format_doubt(updated_doubt)

# --- Routes ---
@router.get("/{doubt_id}/answer", response_model=DoubtResponse)
async def get_doubt_answers(doubt_id: str):
    if not ObjectId.is_valid(doubt_id):
        raise HTTPException(status_code=400, detail="Invalid doubt ID format")
    
    # Await the async call
    doubt = await collection.find_one({"_id": ObjectId(doubt_id)})
    
    if not doubt:
        raise HTTPException(status_code=404, detail="Doubt not found")
    
    return await format_doubt(doubt)


@router.get("/answered/me", response_model=List[DoubtResponse])
async def get_answered_doubts(user_id: str = Depends(get_current_user)):
    """
    Get all doubts that the current user has answered.
    """
    # Find doubts where the answers array contains a document with user_id
    doubts_cursor = collection.find({"answers.user_id": user_id}).sort("created_at", -1)
    doubts_list = await doubts_cursor.to_list(100)

    if not doubts_list:
        return []

    # Format each doubt to match your Pydantic model
    formatted_doubts = [await format_doubt(d) for d in doubts_list]
    return formatted_doubts



@router.get("/solved", response_model=List[dict])
async def get_solved_problems(user_id: str = Depends(get_current_user)):
    """
    Get all doubts/problems that the current user has answered.
    """
    doubts_cursor = collection.find({"answers.user_id": user_id}).sort("created_at", -1)
    doubts_list = await doubts_cursor.to_list(100)

    # Format for frontend
    formatted_doubts = [await format_doubt(d) for d in doubts_list]
    return formatted_doubts

@router.get("/solved/{user_identifier}", response_model=List[DoubtResponse])
async def get_solved_problems_by_user(user_identifier: str = Depends(get_current_user)):
    """
    Get all doubts solved (answered) by a specific user.
    user_identifier can be:
    - user_id (ObjectId)
    - OR user name
    """

    # 1️⃣ Resolve user_id
    if ObjectId.is_valid(user_identifier):
        user_id = user_identifier
    else:
        user = await users_collection.find_one(
            {"name": user_identifier},
            {"_id": 1}
        )
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        user_id = str(user["_id"])

    # 2️⃣ Find doubts where this user answered
    doubts_cursor = collection.find(
        {"answers.user_id": user_id}
    ).sort("created_at", -1)

    doubts_list = await doubts_cursor.to_list(100)

    # 3️⃣ Format output
    return [await format_doubt(d) for d in doubts_list]




async def get_user_name(user_id: str) -> str:
    if not ObjectId.is_valid(user_id):
        return "Unknown"

    user = await users_collection.find_one(
        {"_id": ObjectId(user_id)},
        {"name": 1}
    )

    return user.get("name", "Anonymous") if user else "Anonymous"



async def format_doubt(doubt) -> dict:
    if not doubt:
        return None

    # Convert doubt ID
    doubt["id"] = str(doubt["_id"])
    doubt.pop("_id", None)

    # 🔹 Add doubt owner name (optional but recommended)
    doubt["user_name"] = await get_user_name(doubt["user_id"])

    # 🔹 Process answers
    formatted_answers = []
    for ans in doubt.get("answers", []):
        ans["answer_id"] = str(ans["answer_id"])

        # 🔥 ADD USER NAME HERE
        ans["user_name"] = await get_user_name(ans["user_id"])
        

        formatted_answers.append(ans)

    doubt["answers"] = formatted_answers
    return doubt




