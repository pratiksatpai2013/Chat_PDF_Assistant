import os
from dotenv import load_dotenv

print("--- Starting Environment Test ---")

# This is the same function your main.py uses
# It looks for a .env file in the current directory
load_dotenv()

# Retrieve the API key from the environment
api_key = os.getenv("GOOGLE_API_KEY")

# Check if the key was found and print the result
if api_key:
    # For security, we'll only show the first few and last few characters
    print("✅ SUCCESS: GOOGLE_API_KEY was loaded successfully.")
    print(f"   Key starts with: '{api_key[:4]}...' and ends with: '...{api_key[-4:]}'")
else:
    print("❌ FAILURE: GOOGLE_API_KEY was not found in the environment.")
    print("   Please check the following:")
    print("   1. Is there a file named '.env' (with a dot) in the 'backend' folder?")
    print("   2. Is the variable name inside the .env file exactly 'GOOGLE_API_KEY'?")

print("--- Finished Environment Test ---")