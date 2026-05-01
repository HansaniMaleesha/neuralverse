import "./styles.css";
import { initScene } from "./scene.js";

// Start the magical background
initScene();

// ── DOM Elements ──────────────────────────────────────────────────────────
const textInput = document.getElementById("text-input");
const writeBtn = document.getElementById("write-btn");
const chatHistory = document.getElementById("chat-history");
const landingPage = document.getElementById("landing-page");
const openDiaryBtn = document.getElementById("open-diary-btn");
const diaryContainer = document.getElementById("diary-container");

// ── Landing Page Logic ────────────────────────────────────────────────────
openDiaryBtn.addEventListener("click", () => {
  landingPage.classList.add("fade-out");
  diaryContainer.classList.remove("hidden-diary");
});
const diaryPages = document.getElementById("diary-pages");

let isWriting = false;

// ── API Configuration ─────────────────────────────────────────────────────
const API_BASE = window.location.hostname === "localhost" 
  ? "/api" 
  : "http://localhost:8000/api";

// ── Event Listeners ───────────────────────────────────────────────────────
textInput.addEventListener("input", () => {
  // Auto-resize textarea
  textInput.style.height = "auto";
  textInput.style.height = Math.min(textInput.scrollHeight, 120) + "px";
});

writeBtn.addEventListener("click", () => {
  submitEntry();
});

textInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    submitEntry();
  }
});

// ── Core Logic ────────────────────────────────────────────────────────────
async function submitEntry() {
  const text = textInput.value.trim();
  if (!text || isWriting) return;

  isWriting = true;
  writeBtn.disabled = true;

  // 1. Add User Message
  addMessage(text, "user-message");
  
  // Clear input
  textInput.value = "";
  textInput.style.height = "auto";
  
  // 2. Add Typing Indicator
  const typingId = addTypingIndicator();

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
    
    // 3. Remove typing, add Diary response
    removeMessage(typingId);
    
    // Add the magic ink-fade-in effect to the response
    addMessage(data.reply, "diary-message ink-fade-in");

  } catch (error) {
    console.error("❌ Diary error:", error);
    removeMessage(typingId);
    addMessage("The ink smears and distorts... Something went wrong.", "diary-message ink-fade-in");
  } finally {
    isWriting = false;
    writeBtn.disabled = false;
    textInput.focus();
  }
}

// ── UI Helpers ────────────────────────────────────────────────────────────
function addMessage(text, className) {
  const msgDiv = document.createElement("div");
  msgDiv.className = `message ${className}`;
  
  const p = document.createElement("p");
  p.textContent = text;
  
  msgDiv.appendChild(p);
  chatHistory.appendChild(msgDiv);
  
  scrollToBottom();
  return msgDiv.id; // Optional if we generate ids
}

function addTypingIndicator() {
  const id = "typing-" + Date.now();
  const msgDiv = document.createElement("div");
  msgDiv.id = id;
  msgDiv.className = "message diary-message";
  
  const p = document.createElement("p");
  p.className = "typing-indicator";
  p.textContent = "Writing...";
  
  msgDiv.appendChild(p);
  chatHistory.appendChild(msgDiv);
  
  scrollToBottom();
  return id;
}

function removeMessage(id) {
  const el = document.getElementById(id);
  if (el) el.remove();
}

function scrollToBottom() {
  setTimeout(() => {
    diaryPages.scrollTop = diaryPages.scrollHeight;
  }, 50);
}
