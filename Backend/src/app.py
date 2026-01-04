from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from src.auth.routes import router as auth_router
from src.auth.doubtroutes import router as doubt_router
app = FastAPI()

app.include_router(auth_router)
app.include_router(doubt_router)
# Allow React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173","*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"message": "Backend connected successfully 🚀"}

@app.get("/test")
def test():
    return {"status": "API working"}
