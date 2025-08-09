from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel
import shutil
import os
import traceback
from services.pdf_loader import load_and_chunk_pdf
from services.retriever import store_documents
from services.rag_chain import create_rag_chain

router = APIRouter()
rag_chain = create_rag_chain()

class ChatRequest(BaseModel):
    question: str

class ChatResponse(BaseModel):
    answer: str

@router.post("/upload-pdf/", status_code=201)
async def upload_pdf(file: UploadFile = File(...)):
    """
    Endpoint to upload a PDF. It processes the PDF and stores it in the vector DB.
    """
    if file.content_type != "application/pdf":
        raise HTTPException(status_code=400, detail="Invalid file type. Please upload a PDF.")
    
    upload_dir = "temp_uploads"
    os.makedirs(upload_dir, exist_ok=True)
    file_path = os.path.join(upload_dir, file.filename)
    
    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        chunks = load_and_chunk_pdf(file_path)
        if not chunks:
            raise HTTPException(status_code=500, detail="Failed to process PDF.")
            
        store_documents(chunks)
        
    except Exception as e:
        print("--- AN ERROR OCCURRED ---")
        traceback.print_exc()  # This will print the full error traceback
        # ---------------------------------
        raise HTTPException(status_code=500, detail=f"An error occurred: {str(e)}")
    finally:
        if os.path.exists(file_path):
            os.remove(file_path)
            
    return {"message": f"Successfully uploaded and processed {file.filename}"}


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