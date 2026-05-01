"""
Virtual Diary API Server
FastAPI application serving the magical diary endpoints.
"""

import os
import time
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from dotenv import load_dotenv

# Load env vars
load_dotenv()

from .models import TextInput, DiaryResponse
from .nlp_engine import generate_diary_response


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup/shutdown lifecycle."""
    print("📖 Virtual Diary API starting...")
    if not os.getenv("GEMINI_API_KEY"):
        print("⚠️ WARNING: GEMINI_API_KEY is not set. Diary will not be able to reply.")
    yield
    print("📖 Virtual Diary API shutting down.")


app = FastAPI(
    title="Virtual Diary API",
    description="A sentient, magical diary powered by Gemini",
    version="1.0.0",
    lifespan=lifespan,
)

# Enable CORS for the frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
async def health_check():
    """Health check endpoint for Docker."""
    return {"status": "healthy"}


@app.post("/api/analyze", response_model=DiaryResponse)
async def analyze(input_data: TextInput):
    """
    Send the user's entry to the diary and get a response.
    """
    try:
        start = time.perf_counter()
        
        # Get magical response from Gemini
        result = generate_diary_response(input_data.text)
        
        elapsed = round((time.perf_counter() - start) * 1000, 2)
        print(f"✍️ Diary replied in {elapsed}ms")
        return result
    except Exception as e:
        print(f"❌ Diary error: {e}")
        raise HTTPException(status_code=500, detail=f"Diary magic failed: {str(e)}")
