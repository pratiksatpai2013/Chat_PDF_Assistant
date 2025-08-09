import os
from dotenv import load_dotenv
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser
from langchain_google_genai import ChatGoogleGenerativeAI
from .retriever import setup_and_get_retriever

load_dotenv()

def create_rag_chain():
    """
    Creates the complete RAG chain for answering questions.
    
    Why: This is the core of our application's logic. LangChain Expression
    Language (LCEL) allows us to declaratively 'pipe' components together.
    The flow is:
    1. The user's question is passed to the retriever.
    2. The retriever fetches relevant documents (context).
    3. The context and question are formatted by the prompt.
    4. The formatted prompt is sent to the LLM (Gemini).
    5. The LLM's response is parsed into a clean string.
    """
    retriever = setup_and_get_retriever()
    
    # The prompt template is crucial for instructing the LLM
    template = """
    You are a helpful assistant that answers questions based on the provided context.
    Answer the user's question based only on the following context.
    If the context does not contain the answer, state that you don't know.
    
    Context:
    {context}
    
    Question:
    {question}
    """
    
    prompt = ChatPromptTemplate.from_template(template)
    
    # Initialize the Gemini LLM
    llm = ChatGoogleGenerativeAI(
    model="gemini-1.5-flash", 
    google_api_key=os.getenv("GOOGLE_API_KEY"),
    temperature=0.3
)

    # Create the chain using LCEL
    rag_chain = (
        {"context": retriever, "question": RunnablePassthrough()}
        | prompt
        | llm
        | StrOutputParser()
    )
    
    return rag_chain