import fitz  # PyMuPDF
from typing import List
from langchain_core.documents import Document
from langchain.text_splitter import RecursiveCharacterTextSplitter

def load_and_chunk_pdf(file_path: str) -> List[Document]:
    """
    Loads a PDF and splits it into page-aware documents (chunks).

    Why this is better: Instead of one long text blob, we process page by page.
    Each chunk is now a LangChain `Document` object containing the text
    and metadata pointing to its source page.
    """
    doc = fitz.open(file_path)
    all_chunks = []
    
    # Initialize the text splitter
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200,
        separators=["\n\n", "\n", ". ", " ", ""]
    )

    # 1. Iterate through each page of the PDF
    for page_num, page in enumerate(doc):
        page_text = page.get_text()

        if not page_text: # Skip empty pages
            continue

        # 2. Split the text of the current page into smaller chunks
        page_chunks = text_splitter.split_text(page_text)

        # 3. For each chunk, create a Document object with metadata
        for chunk_text in page_chunks:
            all_chunks.append(
                Document(
                    page_content=chunk_text,
                    metadata={
                        'page': page_num + 1 # Add page number (1-indexed)
                    }
                )
            ) 

    doc.close()
    return all_chunks