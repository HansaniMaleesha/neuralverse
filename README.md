# 🌌 NeuralVerse — AI-Powered 3D Text Universe

> Transform text into a living 3D particle universe using NLP analysis.

![Python](https://img.shields.io/badge/Python-3.11-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-r169-000000?style=for-the-badge&logo=threedotjs&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![spaCy](https://img.shields.io/badge/spaCy-NLP-09A3D5?style=for-the-badge&logo=spacy&logoColor=white)

---

## ✨ What Is NeuralVerse?

NeuralVerse is an interactive NLP text analysis platform that transforms any text into a stunning 3D particle visualization. Paste text — a news article, poem, essay, or tweet — and watch it come alive as a particle nebula where:

- 🎨 **Particle colors** represent detected emotions (joy = gold, anger = crimson, sadness = blue)
- 🌐 **Particle clusters** form around named entities (people, organizations, places)
- 💫 **Sentiment rings** orbit the scene based on overall sentiment polarity
- 🔗 **Connection lines** show entity relationships
- 🌊 **Real-time morphing** — particles smoothly transition as you analyze new text

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│                   Docker Compose                     │
│  ┌──────────────────┐    ┌────────────────────────┐  │
│  │   Frontend        │    │   Backend              │  │
│  │   Nginx + Vite    │───▶│   FastAPI + spaCy      │  │
│  │   Three.js 3D     │◀───│   VADER Sentiment      │  │
│  │   Port 3000       │    │   NER + Emotion + KP   │  │
│  └──────────────────┘    │   Port 8000             │  │
│                          └────────────────────────┘  │
└─────────────────────────────────────────────────────┘
```

## 🚀 Quick Start

### With Docker (Recommended)

```bash
# Clone the repo
git clone https://github.com/yourusername/neuralverse.git
cd neuralverse

# Build and run
docker-compose up --build

# Open in browser
# → http://localhost:3000
```

### Local Development

**Backend:**
```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python -m spacy download en_core_web_sm
uvicorn app.main:app --reload --port 8000
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

## 📡 API Documentation

### `POST /api/analyze`

Analyze text and return NLP results.

**Request:**
```json
{
  "text": "The amazing team at Google launched an incredible AI product in San Francisco."
}
```

**Response:**
```json
{
  "sentiment": {
    "compound": 0.7184,
    "positive": 0.38,
    "negative": 0.0,
    "neutral": 0.62,
    "label": "positive"
  },
  "entities": [
    { "text": "Google", "label": "ORG", "color": "#C084FC" },
    { "text": "San Francisco", "label": "GPE", "color": "#22D3EE" }
  ],
  "emotions": [
    { "name": "joy", "score": 0.82, "color": "#FFD700" },
    { "name": "surprise", "score": 0.45, "color": "#FF69B4" }
  ],
  "key_phrases": [
    { "text": "incredible AI product", "score": 0.95 },
    { "text": "amazing team", "score": 0.78 }
  ],
  "word_count": 13,
  "sentence_count": 1,
  "char_count": 78
}
```

### `GET /api/health`

Health check for Docker container monitoring.

## 🧠 NLP Pipeline

| Stage | Tool | Purpose |
|-------|------|---------|
| Sentiment Analysis | VADER | Lexicon-based sentiment scoring (compound, pos, neg, neu) |
| Named Entity Recognition | spaCy `en_core_web_sm` | Extracts PERSON, ORG, GPE, LOC, DATE, etc. |
| Emotion Detection | NRC-inspired Lexicon | Detects 8 emotions: joy, sadness, anger, fear, surprise, trust, anticipation, disgust |
| Key Phrase Extraction | spaCy Noun Chunks | Identifies important noun phrases with frequency scoring |

## 🎮 3D Visualization

Built with **Three.js** using high-performance techniques:

- `BufferGeometry` + `Points` for 5000+ particles at 60fps
- Additive blending for neon glow effects
- `OrbitControls` for interactive camera
- Exponential fog for depth perception
- Smooth particle morphing with custom easing functions
- Auto-rotating ambient particle nebula

## 🛠️ Tech Stack

| Layer | Technology | Why |
|-------|------------|-----|
| **Backend** | Python 3.11 + FastAPI | Async, type-safe, auto-generated OpenAPI docs |
| **NLP** | spaCy + VADER | No API keys, runs locally, fast and deterministic |
| **Frontend** | Vanilla JS + Vite | Zero framework overhead, maximum Three.js control |
| **3D Engine** | Three.js r169 | Industry-standard WebGL, BufferGeometry performance |
| **DevOps** | Docker + Compose | Multi-container orchestration, production-ready |
| **Styling** | Vanilla CSS | Glassmorphism, custom design system, CSS variables |

## 📂 Project Structure

```
neuralverse/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py          # FastAPI server
│   │   ├── models.py         # Pydantic schemas
│   │   └── nlp_engine.py     # NLP analysis pipeline
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── main.js           # App orchestrator
│   │   ├── scene.js          # Three.js 3D engine
│   │   ├── ui.js             # UI components
│   │   └── styles.css        # Design system
│   ├── index.html
│   ├── Dockerfile
│   ├── package.json
│   └── vite.config.js
├── docker-compose.yml
└── README.md
```

## 📜 License

MIT License — feel free to use, modify, and share.

---

<p align="center">
  Built with 🧠 AI + ✨ Creativity
</p>
