from fastapi import FastAPI
from routes import chat  # Import the chat router
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

app = FastAPI(
    title="Chat With PDF API",
    description="An API for uploading PDFs and chatting with them."
)

# Include the router from routes/chat.py
app.include_router(chat.router, prefix="/api")

@app.get("/")
def read_root():
    return {"status": "ok", "message": "Welcome to the Chat With PDF API!"}