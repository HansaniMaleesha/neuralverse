# Dear Luna 🌙
*Whisper your thoughts to the moon.*

**Dear Luna** is a sentient, magical virtual diary inspired by the enchanted objects of the wizarding world. Built with a FastAPI Python backend, Google Gemini AI, and an immersive Three.js frontend, this application provides a deeply personal, magical space to reflect on your day.

---

## ✨ Features

- **Sentient AI Responses:** Powered by Google's `gemini-2.5-flash` model, Luna responds to your entries with brief, mysterious, and empathetic thoughts, writing back to you in glowing magical ink.
- **Continuous Memory:** The backend maintains a global chat session, allowing Luna to remember your name and the context of your conversation as long as the server is running.
- **Immersive 3D Environment:** Built with `Three.js`, the background features a stunning, dynamic magical atmosphere:
  - **The Great Hall Candles:** Slowly bobbing, flickering floating candles.
  - **Slytherin Sparks:** Glowing green magical particles drifting upwards.
  - **Floating Petals:** Soft white feathers/petals fluttering downwards.
  - **Tinkerbell Dust:** Interactive, glowing golden fairy dust that trails behind your mouse cursor!
- **Magical UI:** A dark, frosted-glass leather-bound book interface that elegantly overlays the 3D background.

---

## 🚀 Getting Started

### Prerequisites
- [Docker](https://www.docker.com/) and Docker Compose installed.
- A valid Google Gemini API Key.

### 1. Configure the Environment
Create a `.env` file in the root directory of the project (next to the `docker-compose.yml` file) and add your Gemini API key:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### 2. Build and Run
Use Docker Compose to build and start the application:

```bash
docker compose up --build
```

### 3. Open the Diary
Once the containers are running, open your web browser and navigate to:

```text
http://localhost:3001
```

*(Note: If you are returning to the application after an update, be sure to perform a **Hard Refresh** (`Ctrl + Shift + R`) in your browser to clear the cache and see the latest magical effects!)*

---

## 🛠️ Technology Stack
- **Frontend:** Vanilla JavaScript, HTML5, CSS3, Vite, Three.js
- **Backend:** Python 3.11, FastAPI, Uvicorn, Google Generative AI SDK
- **Deployment:** Docker, Docker Compose, Nginx

---

*“Words are, in my not-so-humble opinion, our most inexhaustible source of magic.”*
