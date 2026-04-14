from pydantic import BaseModel, Field
from typing import Optional


class TextInput(BaseModel):
    """Input model for text analysis."""
    text: str = Field(..., min_length=1, max_length=10000, description="Text to analyze")


class SentimentResult(BaseModel):
    """Sentiment analysis scores."""
    compound: float = Field(..., description="Overall sentiment (-1 to 1)")
    positive: float = Field(..., description="Positive sentiment ratio")
    negative: float = Field(..., description="Negative sentiment ratio")
    neutral: float = Field(..., description="Neutral sentiment ratio")
    label: str = Field(..., description="Human-readable label")


class Entity(BaseModel):
    """A named entity extracted from text."""
    text: str
    label: str  # PERSON, ORG, GPE, etc.
    start: int
    end: int
    color: str  # hex color for visualization


class Emotion(BaseModel):
    """Emotion detection result."""
    name: str
    score: float = Field(..., ge=0.0, le=1.0)
    color: str  # hex color for 3D visualization


class KeyPhrase(BaseModel):
    """Key phrase extracted from text."""
    text: str
    score: float = Field(..., ge=0.0, le=1.0)


class AnalysisResult(BaseModel):
    """Complete NLP analysis result."""
    sentiment: SentimentResult
    entities: list[Entity]
    emotions: list[Emotion]
    key_phrases: list[KeyPhrase]
    word_count: int
    sentence_count: int
    char_count: int
