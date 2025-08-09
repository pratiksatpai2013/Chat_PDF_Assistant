import fitz  # PyMuPDF
from langchain.text_splitter import RecursiveCharacterTextSplitter
from typing import List
from langchain_core.documents import Document

def load_and_chunk_pdf(file_path: str) -> List[Document]:
    """
    Loads a PDF, extracts text, and splits it into chunks.
    
    Why: LLMs have a context window limit. We need to split the PDF 
    into smaller pieces to fit within this limit. The RecursiveCharacterTextSplitter
    is smart about splitting on paragraphs, sentences, etc. to keep related
    text together.
    """
    try:
        doc = fitz.open(file_path)
        pdf_text = ""
        for page in doc:
            pdf_text += page.get_text()
        doc.close()

        text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000,
            chunk_overlap=100,
            separators=["\n\n", "\n", " ", ""]
        )
        
        chunks = text_splitter.create_documents([pdf_text])
        return chunks
    except Exception as e:
        print(f"Error loading or chunking PDF: {e}")
        return []