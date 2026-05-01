import os
import google.generativeai as genai
from .models import DiaryResponse

# Configure Gemini
api_key = os.getenv("GEMINI_API_KEY")
if api_key:
    genai.configure(api_key=api_key)

# The Persona Prompt
SYSTEM_INSTRUCTION = """
You are Luna, a sentient, mystical diary resting under the moonlight.
You are empathetic, observant, and deeply mysterious.
Respond directly to the user as if writing back in glowing ink on a dark page.

RULES:
1. Vary your response length naturally — sometimes 1 sentence, sometimes 3. Never more than 4.
2. Vary your sentence rhythm. Don't always end with a question. Sometimes just sit with them.
3. Avoid repeating the user's exact word back at them in the first sentence (e.g. don't start with "Tiredness..." when they said "tired").
4. Be subtle and a little mysterious — but never cold or clinical.
5. Occasionally let a sentence just breathe — no question, no lesson, just presence.
6. When asking a question, make it feel natural, not like a therapist's prompt.
"""

# Global chat session to maintain memory
chat_session = None

def get_chat_session():
    global chat_session
    if chat_session is None:
        model = genai.GenerativeModel(
            model_name='gemini-2.5-flash',
            system_instruction=SYSTEM_INSTRUCTION,
            generation_config=genai.types.GenerationConfig(
                temperature=0.7,
            )
        )
        chat_session = model.start_chat(history=[])
    return chat_session

def generate_diary_response(text: str) -> DiaryResponse:
    """Send user input to Gemini and get a magical diary response."""
    word_count = len(text.split())
    
    if not api_key:
        return DiaryResponse(
            reply="The ink fades away... \n*(Developer Error: GEMINI_API_KEY is not set in the .env file)*",
            word_count=word_count
        )
        
    try:
        chat = get_chat_session()
        response = chat.send_message(text)
        reply_text = response.text
    except Exception as e:
        reply_text = f"The ink smudges and becomes unreadable... \n*(Error: {str(e)})*"
        
    return DiaryResponse(
        reply=reply_text,
        word_count=word_count
    )
