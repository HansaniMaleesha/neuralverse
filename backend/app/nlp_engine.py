"""
NeuralVerse NLP Engine
Performs sentiment analysis, NER, emotion detection, and key phrase extraction.
"""

import spacy
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
from collections import Counter
import math

from .models import (
    SentimentResult,
    Entity,
    Emotion,
    KeyPhrase,
    AnalysisResult,
)

# ── Load models at module level (singleton) ──────────────────────────────────
nlp = spacy.load("en_core_web_sm")
vader = SentimentIntensityAnalyzer()

# ── Entity color palette ─────────────────────────────────────────────────────
ENTITY_COLORS = {
    "PERSON": "#FF6B9D",     # rose pink
    "ORG": "#C084FC",        # violet
    "GPE": "#22D3EE",        # cyan
    "LOC": "#34D399",        # emerald
    "DATE": "#FBBF24",       # amber
    "TIME": "#FB923C",       # orange
    "MONEY": "#A3E635",      # lime
    "EVENT": "#F472B6",      # pink
    "PRODUCT": "#818CF8",    # indigo
    "WORK_OF_ART": "#E879F9",# fuchsia
    "LAW": "#94A3B8",        # slate
    "NORP": "#2DD4BF",       # teal
    "FAC": "#67E8F9",        # light cyan
    "LANGUAGE": "#FCA5A5",   # light red
    "QUANTITY": "#BEF264",   # light lime
    "ORDINAL": "#D4D4D8",    # zinc
    "CARDINAL": "#A1A1AA",   # gray
    "PERCENT": "#86EFAC",    # green
}

# ── Emotion lexicon (NRC-inspired) ───────────────────────────────────────────
EMOTION_LEXICON = {
    "joy": {
        "keywords": [
            "happy", "joy", "love", "wonderful", "amazing", "beautiful",
            "great", "excellent", "fantastic", "brilliant", "delighted",
            "cheerful", "glad", "pleased", "thrilled", "excited", "elated",
            "bliss", "euphoria", "optimistic", "hope", "grateful", "thankful",
            "celebrate", "laugh", "smile", "enjoy", "fun", "paradise",
            "magnificent", "superb", "awesome", "perfect", "divine",
        ],
        "color": "#FFD700",  # gold
    },
    "sadness": {
        "keywords": [
            "sad", "unhappy", "depressed", "lonely", "grief", "sorrow",
            "miserable", "heartbroken", "melancholy", "gloomy", "despair",
            "tragic", "painful", "hurt", "cry", "tears", "loss", "mourn",
            "suffering", "anguish", "regret", "disappointed", "hopeless",
            "desolate", "wretched", "woeful", "somber", "bleak",
        ],
        "color": "#4A90D9",  # deep blue
    },
    "anger": {
        "keywords": [
            "angry", "furious", "rage", "hate", "hostile", "irritated",
            "outraged", "annoyed", "frustrated", "bitter", "resentful",
            "aggressive", "violent", "fury", "wrath", "mad", "livid",
            "enraged", "infuriated", "antagonistic", "vengeful", "cruel",
            "brutal", "fierce", "savage", "destroy", "attack",
        ],
        "color": "#FF4444",  # crimson
    },
    "fear": {
        "keywords": [
            "fear", "afraid", "scared", "terrified", "anxious", "worried",
            "panic", "horror", "dread", "frightened", "nervous", "uneasy",
            "threat", "danger", "alarm", "paranoid", "phobia", "terror",
            "creepy", "eerie", "sinister", "menacing", "ominous", "doom",
            "nightmare", "haunted", "trembling",
        ],
        "color": "#9B59B6",  # violet
    },
    "surprise": {
        "keywords": [
            "surprise", "shocked", "astonished", "amazed", "stunned",
            "unexpected", "startled", "bewildered", "incredible", "wow",
            "unbelievable", "remarkable", "extraordinary", "sudden",
            "revelation", "discover", "miracle", "wonder", "awe",
        ],
        "color": "#FF69B4",  # hot pink
    },
    "trust": {
        "keywords": [
            "trust", "faithful", "reliable", "honest", "loyal", "devoted",
            "sincere", "genuine", "authentic", "dependable", "confident",
            "secure", "safe", "believe", "integrity", "respect", "honor",
            "dignity", "noble", "virtuous", "worthy",
        ],
        "color": "#2ECC71",  # emerald
    },
    "anticipation": {
        "keywords": [
            "expect", "anticipate", "await", "prepare", "ready", "eager",
            "curious", "interested", "plan", "future", "coming", "soon",
            "promise", "potential", "opportunity", "prospect", "vision",
            "dream", "aspire", "ambition", "goal", "journey",
        ],
        "color": "#F39C12",  # orange
    },
    "disgust": {
        "keywords": [
            "disgust", "revolting", "repulsive", "gross", "nasty", "vile",
            "foul", "loathe", "abhor", "detest", "contempt", "scorn",
            "repugnant", "sickening", "nauseating", "offensive", "horrible",
            "dreadful", "appalling", "atrocious",
        ],
        "color": "#795548",  # brown
    },
}


def analyze_sentiment(text: str) -> SentimentResult:
    """Analyze sentiment using VADER."""
    scores = vader.polarity_scores(text)
    compound = scores["compound"]

    if compound >= 0.05:
        label = "positive"
    elif compound <= -0.05:
        label = "negative"
    else:
        label = "neutral"

    return SentimentResult(
        compound=round(compound, 4),
        positive=round(scores["pos"], 4),
        negative=round(scores["neg"], 4),
        neutral=round(scores["neu"], 4),
        label=label,
    )


def extract_entities(doc) -> list[Entity]:
    """Extract named entities from spaCy doc."""
    entities = []
    seen = set()

    for ent in doc.ents:
        key = (ent.text.lower(), ent.label_)
        if key not in seen:
            seen.add(key)
            entities.append(
                Entity(
                    text=ent.text,
                    label=ent.label_,
                    start=ent.start_char,
                    end=ent.end_char,
                    color=ENTITY_COLORS.get(ent.label_, "#94A3B8"),
                )
            )

    return entities


def detect_emotions(text: str) -> list[Emotion]:
    """Detect emotions using keyword lexicon matching."""
    words = set(text.lower().split())
    total_words = max(len(words), 1)
    emotion_scores = {}

    for emotion, data in EMOTION_LEXICON.items():
        matches = words.intersection(data["keywords"])
        # Score based on keyword density with diminishing returns
        raw_score = len(matches) / total_words
        score = min(1.0, raw_score * 15)  # Scale up but cap at 1.0

        # Apply sigmoid-like smoothing for more natural distribution
        if score > 0:
            score = 1 / (1 + math.exp(-6 * (score - 0.3)))

        emotion_scores[emotion] = {
            "score": round(score, 4),
            "color": data["color"],
        }

    # Sort by score descending
    emotions = [
        Emotion(name=name, score=data["score"], color=data["color"])
        for name, data in sorted(
            emotion_scores.items(), key=lambda x: x[1]["score"], reverse=True
        )
    ]

    return emotions


def extract_key_phrases(doc) -> list[KeyPhrase]:
    """Extract key phrases using noun chunks + frequency scoring."""
    # Get noun chunks
    chunks = [chunk.text.strip().lower() for chunk in doc.noun_chunks if len(chunk.text.strip()) > 2]

    if not chunks:
        return []

    # Count frequency
    freq = Counter(chunks)
    max_freq = max(freq.values()) if freq else 1

    # Score by frequency and length
    phrases = []
    seen = set()
    for chunk_text, count in freq.most_common(15):
        if chunk_text not in seen:
            seen.add(chunk_text)
            freq_score = count / max_freq
            len_score = min(1.0, len(chunk_text.split()) / 4)
            score = round(0.6 * freq_score + 0.4 * len_score, 4)
            phrases.append(KeyPhrase(text=chunk_text, score=score))

    return sorted(phrases, key=lambda x: x.score, reverse=True)[:10]


def analyze_text(text: str) -> AnalysisResult:
    """Run the complete NLP analysis pipeline."""
    doc = nlp(text)

    sentiment = analyze_sentiment(text)
    entities = extract_entities(doc)
    emotions = detect_emotions(text)
    key_phrases = extract_key_phrases(doc)

    sentences = list(doc.sents)

    return AnalysisResult(
        sentiment=sentiment,
        entities=entities,
        emotions=emotions,
        key_phrases=key_phrases,
        word_count=len([t for t in doc if not t.is_punct and not t.is_space]),
        sentence_count=len(sentences),
        char_count=len(text),
    )
