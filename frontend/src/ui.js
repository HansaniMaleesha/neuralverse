/**
 * NeuralVerse — UI Components
 * Manages the results panel, text stats, and dynamic UI updates.
 */

// ── Results Panel Builder ─────────────────────────────────────────────────
export function renderResults(data, container) {
  container.innerHTML = "";

  // Sentiment card
  container.appendChild(buildSentimentCard(data.sentiment));

  // Emotions card
  container.appendChild(buildEmotionsCard(data.emotions));

  // Entities card
  if (data.entities.length > 0) {
    container.appendChild(buildEntitiesCard(data.entities));
  }

  // Key phrases card
  if (data.key_phrases.length > 0) {
    container.appendChild(buildKeyPhrasesCard(data.key_phrases));
  }

  container.classList.add("visible");
}

export function hideResults(container) {
  container.classList.remove("visible");
}

// ── Sentiment Card ────────────────────────────────────────────────────────
function buildSentimentCard(sentiment) {
  const card = document.createElement("div");
  card.className = "result-card";
  card.id = "sentiment-card";

  // Determine gradient for the meter
  const compound = sentiment.compound;
  let fillColor, fillWidth, fillLeft;

  if (compound >= 0) {
    fillColor = "linear-gradient(90deg, #94A3B8, #34D399)";
    fillWidth = `${50 + compound * 50}%`;
    fillLeft = "0";
  } else {
    fillColor = "linear-gradient(90deg, #F43F5E, #94A3B8)";
    fillWidth = `${50 + Math.abs(compound) * 50}%`;
    fillLeft = "0";
  }

  card.innerHTML = `
    <div class="card-header">
      <div class="card-icon" style="background: rgba(124, 58, 237, 0.15); color: #C084FC;">💭</div>
      <span class="card-title">Sentiment Analysis</span>
    </div>
    <div class="sentiment-meter">
      <div class="sentiment-fill" style="
        width: ${fillWidth};
        left: ${fillLeft};
        background: ${fillColor};
      "></div>
    </div>
    <div class="sentiment-scores">
      <div class="score-item">
        <div class="score-value" style="color: #34D399;">${(sentiment.positive * 100).toFixed(0)}%</div>
        <div class="score-label">Positive</div>
      </div>
      <div class="score-item">
        <div class="score-value" style="color: #94A3B8;">${(sentiment.neutral * 100).toFixed(0)}%</div>
        <div class="score-label">Neutral</div>
      </div>
      <div class="score-item">
        <div class="score-value" style="color: #F43F5E;">${(sentiment.negative * 100).toFixed(0)}%</div>
        <div class="score-label">Negative</div>
      </div>
    </div>
    <div style="text-align: center; margin-top: 12px;">
      <span class="sentiment-label sentiment-${sentiment.label}">${sentiment.label.toUpperCase()}</span>
    </div>
  `;

  return card;
}

// ── Emotions Card ─────────────────────────────────────────────────────────
function buildEmotionsCard(emotions) {
  const card = document.createElement("div");
  card.className = "result-card";
  card.id = "emotions-card";

  // Only show emotions with score > 0
  const activeEmotions = emotions.filter((e) => e.score > 0.01).slice(0, 6);

  const barsHtml = activeEmotions
    .map(
      (e) => `
    <div class="emotion-row">
      <span class="emotion-name">${e.name}</span>
      <div class="emotion-bar-track">
        <div class="emotion-bar-fill" style="width: ${e.score * 100}%; background: ${e.color};"></div>
      </div>
      <span class="emotion-score">${(e.score * 100).toFixed(0)}%</span>
    </div>
  `
    )
    .join("");

  card.innerHTML = `
    <div class="card-header">
      <div class="card-icon" style="background: rgba(255, 215, 0, 0.12); color: #FFD700;">🎭</div>
      <span class="card-title">Emotion Detection</span>
    </div>
    <div class="emotion-bars">
      ${barsHtml || '<div style="color: var(--text-muted); font-size: 0.75rem;">No strong emotions detected</div>'}
    </div>
  `;

  return card;
}

// ── Entities Card ─────────────────────────────────────────────────────────
function buildEntitiesCard(entities) {
  const card = document.createElement("div");
  card.className = "result-card";
  card.id = "entities-card";

  const tagsHtml = entities
    .slice(0, 12)
    .map(
      (e) => `
    <span class="entity-tag" style="
      background: ${hexToRgba(e.color, 0.12)};
      border-color: ${hexToRgba(e.color, 0.3)};
      color: ${e.color};
    ">
      ${e.text}
      <span class="entity-type">${e.label}</span>
    </span>
  `
    )
    .join("");

  card.innerHTML = `
    <div class="card-header">
      <div class="card-icon" style="background: rgba(6, 182, 212, 0.12); color: #22D3EE;">🏷️</div>
      <span class="card-title">Named Entities (${entities.length})</span>
    </div>
    <div class="entity-tags">
      ${tagsHtml}
    </div>
  `;

  return card;
}

// ── Key Phrases Card ──────────────────────────────────────────────────────
function buildKeyPhrasesCard(phrases) {
  const card = document.createElement("div");
  card.className = "result-card";
  card.id = "phrases-card";

  const phrasesHtml = phrases
    .slice(0, 6)
    .map(
      (p, i) => `
    <div class="phrase-item">
      <span class="phrase-rank">#${i + 1}</span>
      <span class="phrase-text">${p.text}</span>
      <div class="phrase-score-bar">
        <div class="phrase-score-fill" style="width: ${p.score * 100}%;"></div>
      </div>
    </div>
  `
    )
    .join("");

  card.innerHTML = `
    <div class="card-header">
      <div class="card-icon" style="background: rgba(251, 191, 36, 0.12); color: #FBBF24;">🔑</div>
      <span class="card-title">Key Phrases</span>
    </div>
    <div class="phrase-list">
      ${phrasesHtml}
    </div>
  `;

  return card;
}

// ── Text Stats ────────────────────────────────────────────────────────────
export function renderTextStats(data, container) {
  container.innerHTML = `
    <div class="stat-badge">
      <span class="stat-badge-icon">📝</span>
      <span class="stat-badge-value">${data.word_count}</span>
      <span class="stat-badge-label">Words</span>
    </div>
    <div class="stat-badge">
      <span class="stat-badge-icon">📄</span>
      <span class="stat-badge-value">${data.sentence_count}</span>
      <span class="stat-badge-label">Sentences</span>
    </div>
    <div class="stat-badge">
      <span class="stat-badge-icon">🔤</span>
      <span class="stat-badge-value">${data.char_count.toLocaleString()}</span>
      <span class="stat-badge-label">Characters</span>
    </div>
  `;

  container.classList.add("visible");
}

export function hideTextStats(container) {
  container.classList.remove("visible");
}

// ── Utilities ─────────────────────────────────────────────────────────────
function hexToRgba(hex, alpha) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
