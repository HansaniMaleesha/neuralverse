/**
 * NeuralVerse — Main Application
 * Orchestrates UI, API calls, and 3D scene updates.
 */

import "./styles.css";
import { NeuralScene } from "./scene.js";
import { renderResults, hideResults, renderTextStats, hideTextStats } from "./ui.js";

// ── DOM Elements ──────────────────────────────────────────────────────────
const canvasContainer = document.getElementById("canvas-container");
const textInput = document.getElementById("text-input");
const analyzeBtn = document.getElementById("analyze-btn");
const charCount = document.getElementById("char-count");
const resultsPanel = document.getElementById("results-panel");
const textStatsEl = document.getElementById("text-stats");
const welcomeOverlay = document.getElementById("welcome-overlay");

// ── Initialize 3D Scene ───────────────────────────────────────────────────
const scene = new NeuralScene(canvasContainer);

// ── State ─────────────────────────────────────────────────────────────────
let isAnalyzing = false;
let debounceTimer = null;
let hasAnalyzed = false;

// ── API Configuration ─────────────────────────────────────────────────────
const API_BASE = window.location.hostname === "localhost" 
  ? "/api" 
  : "http://localhost:8000/api";

// ── Event Listeners ───────────────────────────────────────────────────────

// Text input — character count
textInput.addEventListener("input", () => {
  const len = textInput.value.length;
  charCount.textContent = `${len.toLocaleString()} / 10,000`;
  charCount.classList.toggle("warning", len > 8000);

  // Auto-resize textarea
  textInput.style.height = "auto";
  textInput.style.height = Math.min(textInput.scrollHeight, 160) + "px";
});

// Analyze button
analyzeBtn.addEventListener("click", () => {
  analyzeText();
});

// Keyboard shortcuts
document.addEventListener("keydown", (e) => {
  // Ctrl+Enter to analyze
  if (e.ctrlKey && e.key === "Enter") {
    e.preventDefault();
    analyzeText();
  }

  // Ctrl+L to clear
  if (e.ctrlKey && e.key === "l") {
    e.preventDefault();
    clearAll();
  }
});

// ── Analyze Function ──────────────────────────────────────────────────────
async function analyzeText() {
  const text = textInput.value.trim();
  if (!text || isAnalyzing) return;

  isAnalyzing = true;
  analyzeBtn.classList.add("loading");
  analyzeBtn.disabled = true;

  try {
    const response = await fetch(`${API_BASE}/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();

    // Hide welcome, show results
    welcomeOverlay.classList.add("hidden");
    hasAnalyzed = true;

    // Update 3D scene
    scene.updateFromAnalysis(data);

    // Update UI panels
    renderResults(data, resultsPanel);
    renderTextStats(data, textStatsEl);

    console.log("✅ Analysis complete:", data);
  } catch (error) {
    console.error("❌ Analysis failed:", error);
    showError(error.message);
  } finally {
    isAnalyzing = false;
    analyzeBtn.classList.remove("loading");
    analyzeBtn.disabled = false;
  }
}

// ── Clear Function ────────────────────────────────────────────────────────
function clearAll() {
  textInput.value = "";
  charCount.textContent = "0 / 10,000";
  textInput.style.height = "auto";

  hideResults(resultsPanel);
  hideTextStats(textStatsEl);

  scene.reset();

  if (hasAnalyzed) {
    welcomeOverlay.classList.remove("hidden");
    hasAnalyzed = false;
  }
}

// ── Error Display ─────────────────────────────────────────────────────────
function showError(message) {
  const errorEl = document.createElement("div");
  errorEl.style.cssText = `
    position: fixed;
    top: 20px;
    left: 50%;
    transform: translateX(-50%);
    padding: 12px 24px;
    background: rgba(244, 63, 94, 0.15);
    border: 1px solid rgba(244, 63, 94, 0.3);
    border-radius: 12px;
    color: #FCA5A5;
    font-family: var(--font-mono);
    font-size: 0.8rem;
    backdrop-filter: blur(12px);
    z-index: 100;
    animation: card-enter 0.3s ease-out;
  `;
  errorEl.textContent = `⚠️ ${message}`;
  document.body.appendChild(errorEl);

  setTimeout(() => {
    errorEl.style.opacity = "0";
    errorEl.style.transition = "opacity 0.3s";
    setTimeout(() => errorEl.remove(), 300);
  }, 4000);
}

// ── Startup ───────────────────────────────────────────────────────────────
console.log("🌌 NeuralVerse initialized");
