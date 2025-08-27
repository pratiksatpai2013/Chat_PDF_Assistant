import os
from dotenv import load_dotenv
from qdrant_client import QdrantClient
from qdrant_client.http.models import Distance, VectorParams
from langchain_google_genai  import GoogleGenerativeAIEmbeddings
from langchain_qdrant import QdrantVectorStore as Qdrant
from typing import List
from langchain_core.documents import Document

# Load environment variables
load_dotenv()

# We'll use a constant for the collection name
QDRANT_COLLECTION_NAME = "my_pdf_collection"

def get_qdrant_client():
    """Initializes and returns a Qdrant client configured for Qdrant Cloud."""
    return QdrantClient(
        url=os.getenv("QDRANT_URL"), 
        api_key=os.getenv("QDRANT_API_KEY"),
    )

def setup_and_get_retriever():
    """
    Sets up the Qdrant vector store and returns a retriever object.
    
    Why: This function encapsulates the entire setup for our vector database.
    It initializes the embedding model and the Qdrant store, making it
    ready to be used in our RAG chain.
    """
    embeddings = GoogleGenerativeAIEmbeddings(
        model="models/embedding-001",
        google_api_key=os.getenv("GOOGLE_API_KEY") 
    )
    
    qdrant_store = Qdrant(
        client=get_qdrant_client(), 
        collection_name=QDRANT_COLLECTION_NAME, 
        embedding=embeddings
    )
    
    # The retriever is the component that fetches relevant documents
    return qdrant_store.as_retriever()

async def store_documents(chunks: List[Document]):
    """
    Stores document chunks in the Qdrant vector store.
    
    Why: This is the 'indexing' step. We convert our text chunks into
    numerical vectors (embeddings) and store them in Qdrant. This allows
    for efficient similarity search later.
    """
    embeddings = GoogleGenerativeAIEmbeddings(
        model="models/embedding-001",
        google_api_key=os.getenv("GOOGLE_API_KEY") 
    )
    client = get_qdrant_client()

    # Ensure the collection exists
    try:
        client.recreate_collection(
            collection_name=QDRANT_COLLECTION_NAME,
            vectors_config=VectorParams(size=768, distance=Distance.COSINE),
        )
    except Exception as e:
        # This can happen if the collection already exists with different config
        print(f"Collection might already exist. Continuing... Error: {e}")

    Qdrant.from_documents(
    documents=chunks,
    embedding=embeddings,
    url=os.getenv("QDRANT_URL"),
    api_key=os.getenv("QDRANT_API_KEY"),
    collection_name=QDRANT_COLLECTION_NAME,
)
    print(f"Successfully stored {len(chunks)} chunks in Qdrant.")