import asyncio
from dotenv import load_dotenv
from services.rag_chain import create_rag_chain
from services.retriever import setup_and_get_retriever

async def main():
    print("--- Starting Comprehensive RAG Pipeline Test ---")
    load_dotenv()
    
    # Define the question you want to test
    test_question = "What is Nifty 50?"
    print(f"Testing with question: '{test_question}'")
    print("="*50)

    # --- PART 1: TEST THE RETRIEVER IN ISOLATION ---
    print("\n--- 1. Testing Retriever Step ---")
    print("Finding relevant chunks for the question...")
    
    try:
        # Set up and invoke just the retriever
        retriever = setup_and_get_retriever()
        retrieved_docs = await retriever.ainvoke(test_question)

        if not retrieved_docs:
            print("❌ RETRIEVAL FAILED: The retriever returned an empty list.")
        else:
            print(f"✅ RETRIEVAL SUCCESS: Found {len(retrieved_docs)} chunks.")
            # Print the retrieved chunks to inspect them
            for i, doc in enumerate(retrieved_docs):
                print(f"\n--- Chunk {i+1} (from Page: {doc.metadata.get('page', 'N/A')}) ---")
                print(doc.page_content)
    except Exception as e:
        print(f"❌ An error occurred during retrieval: {e}")
    
    print("="*50)

    # --- PART 2: TEST THE FULL RAG CHAIN ---
    print("\n--- 2. Testing Full RAG Chain Step ---")
    print("Invoking the full chain with the retrieved context... please wait.")

    try:
        # Create and invoke the full chain
        rag_chain = create_rag_chain()
        result = rag_chain.invoke(test_question)
        
        print("\n✅ CHAIN SUCCESS: The RAG chain returned a result.")
        print("\n--- LLM Final Answer ---")
        print(result)
    
    except Exception as e:
        print(f"\n❌ An error occurred while invoking the chain: {e}")


if __name__ == "__main__":
    asyncio.run(main())