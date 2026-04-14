"""
NeuralVerse API Server
FastAPI application serving NLP analysis endpoints.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import time

from .models import TextInput, AnalysisResult
from .nlp_engine import analyze_text


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup/shutdown lifecycle."""
    # Warm up NLP models on startup
    print("🧠 NeuralVerse API starting...")
    print("📦 NLP models loaded and ready.")
    yield
    print("👋 NeuralVerse API shutting down.")


app = FastAPI(
    title="NeuralVerse API",
    description="AI-Powered Text Analysis Engine with NLP",
    version="1.0.0",
    lifespan=lifespan,
)

# ── CORS ─────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Endpoints ────────────────────────────────────────────────────────────────


@app.get("/api/health")
async def health_check():
    """Health check endpoint for Docker and monitoring."""
    return {"status": "healthy", "service": "neuralverse-api", "version": "1.0.0"}


@app.post("/api/analyze", response_model=AnalysisResult)
async def analyze(input_data: TextInput):
    """
    Analyze text using the NLP pipeline.

    Returns sentiment, named entities, emotions, and key phrases.
    """
    try:
        start = time.perf_counter()
        result = analyze_text(input_data.text)
        elapsed = round((time.perf_counter() - start) * 1000, 2)
        print(f"✅ Analyzed {len(input_data.text)} chars in {elapsed}ms")
        return result
    except Exception as e:
        print(f"❌ Analysis error: {e}")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")


@app.get("/")
async def root():
    """Root endpoint — redirect to docs."""
    return {
        "message": "🌌 NeuralVerse API",
        "docs": "/docs",
        "health": "/api/health",
        "analyze": "POST /api/analyze",
    }
