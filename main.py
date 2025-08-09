from fastapi import FastAPI
from routes import chat  # Import the chat router
from dotenv import load_dotenv
from fastapi.middleware.cors import CORSMiddleware

# Load environment variables from .env file
load_dotenv() 

app = FastAPI(
    title="Chat With PDF API",
    description="An API for uploading PDFs and chatting with them."
)

# This list of origins includes address of frontend
origins = [
    "http://localhost:5173",
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"], # Allow all methods (GET, POST, etc.)
    allow_headers=["*"], # Allow all headers
)


# Include the router from routes/chat.py
app.include_router(chat.router, prefix="/api")

@app.get("/")
def read_root():
    return {"status": "ok", "message": "Welcome to the Chat With PDF API!"}