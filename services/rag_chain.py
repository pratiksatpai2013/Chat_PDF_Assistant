import os
from dotenv import load_dotenv
# NEW: Import the simpler PromptTemplate
from langchain_core.prompts import PromptTemplate
from langchain_core.runnables import RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser
from langchain_google_genai import ChatGoogleGenerativeAI
from .retriever import setup_and_get_retriever
from langchain_core.runnables import RunnableLambda

load_dotenv()

def format_docs(docs):
    """
    Formats the retrieved documents into a single string, including page numbers.
    """
    return "\n\n".join(
        f"--- Document from Page {doc.metadata.get('page', 'N/A')} ---\n{doc.page_content}"
        for doc in docs
    )

def create_rag_chain():
    retriever = setup_and_get_retriever()
    
    # --- SIMPLIFIED PROMPT TEMPLATE ---
    template = """
    SYSTEM INSTRUCTIONS:
    You are an expert assistant. Use the following context to answer the user's question.
    Provide a concise answer and cite the source page number in the format `(page: X)`.
    Be a little elaborate in answering the question and making the user really understand.
    If the information to answer the question is not available in the context,
    state that you cannot answer.

    CONTEXT:
    {context}

    QUESTION:
    {question}

    ANSWER:
    """
    
    prompt = PromptTemplate(
        template=template,
        input_variables=["context", "question"]
    )

    llm = ChatGoogleGenerativeAI(
        model="gemini-2.5-flash",
        google_api_key=os.getenv("GOOGLE_API_KEY"),
        temperature=0.5
    )
    
    rag_chain = (
        {
            "context": retriever | RunnableLambda(format_docs),
            "question": RunnablePassthrough()
        }
        | prompt
        | llm
        | StrOutputParser()
    )
    
    return rag_chain