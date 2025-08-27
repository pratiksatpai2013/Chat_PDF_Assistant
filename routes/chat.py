from fastapi import APIRouter, UploadFile, File, HTTPException, BackgroundTasks
from pydantic import BaseModel
import shutil
import os
import traceback
import asyncio
import uuid
from typing import Dict, Any

from services.pdf_loader import load_and_chunk_pdf
from services.retriever import store_documents
from services.rag_chain import create_rag_chain

router = APIRouter()
rag_chain = create_rag_chain()

# In-memory dictionary to store the status of each task
# Note: This is not persistent. The status will be lost on server restart.
TASK_STATUS: Dict[str, Any] = {}

class TaskStatusResponse(BaseModel):
    status: str
    message: str | None = None
    task_id: str

class ChatRequest(BaseModel):
    question: str

class ChatResponse(BaseModel):
    answer: str

@router.get("/status/{task_id}", response_model=TaskStatusResponse)
async def get_task_status(task_id: str):
    """
    Endpoint to check the status of a background task.
    """
    if task_id not in TASK_STATUS:
        raise HTTPException(status_code=404, detail="Task ID not found.")
    
    status_info = TASK_STATUS[task_id]
    return TaskStatusResponse(
        status=status_info.get("status"),
        message=status_info.get("message"),
        task_id=task_id
    )

async def _run_pdf_processing(task_id: str, file_path: str):
    """
    The background task that performs the long-running PDF processing.
    """
    TASK_STATUS[task_id] = {"status": "processing", "message": "Starting PDF parsing..."}
    try:
        # Step 1: Load and Chunk the PDF
        chunks = load_and_chunk_pdf(file_path)
        if not chunks:
            TASK_STATUS[task_id] = {"status": "failed", "message": "Failed to process PDF."}
            return
        
        TASK_STATUS[task_id] = {"status": "processing", "message": "Generating embeddings and storing in Qdrant..."}
        
        # Step 2: Store the documents in Qdrant
        await store_documents(chunks)
        
        TASK_STATUS[task_id] = {"status": "complete", "message": "PDF is ready for chat."}
    
    except Exception as e:
        print("--- AN ERROR OCCURRED IN BACKGROUND TASK ---")
        traceback.print_exc()
        TASK_STATUS[task_id] = {"status": "failed", "message": f"An error occurred: {str(e)}"}
    
    finally:
        # Clean up the temporary file
        if os.path.exists(file_path):
            os.remove(file_path)

@router.post("/upload-pdf/", status_code=202)
async def upload_pdf(background_tasks: BackgroundTasks, file: UploadFile = File(...)):
    """
    Endpoint to upload a PDF. It starts the processing in the background and returns immediately.
    """
    if file.content_type != "application/pdf":
        raise HTTPException(status_code=400, detail="Invalid file type. Please upload a PDF.")
    
    # Generate a unique task ID
    task_id = str(uuid.uuid4())
    
    # Create the temporary upload directory if it doesn't exist
    upload_dir = "temp_uploads"
    os.makedirs(upload_dir, exist_ok=True)
    file_path = os.path.join(upload_dir, file.filename)
    
    # Save the file to the temp directory
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # Add the PDF processing as a background task
    # We pass the task_id and file_path as arguments
    background_tasks.add_task(_run_pdf_processing, task_id, file_path)
    
    # Immediately return a response to the client
    return {"task_id": task_id, "message": "PDF upload accepted. Processing started in the background."}



@router.post("/chat/", response_model=ChatResponse)
async def chat_with_pdf(request: ChatRequest):
    """
    Endpoint to ask a question and get an answer from the PDF.
    """
    try:
        # Invoke the RAG chain with the user's question
        answer = rag_chain.invoke(request.question)
        return ChatResponse(answer=answer)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error during chat processing: {str(e)}")