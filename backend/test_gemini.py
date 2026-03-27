import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()
api_key = os.environ.get("GEMINI_API_KEY")
print(f"API Key loaded: {'Yes' if api_key else 'No'} (starts with {api_key[:5] if api_key else 'N/A'})")

genai.configure(api_key=api_key)
model = genai.GenerativeModel('gemini-2.5-flash')

try:
    print("Sending prompt...")
    response = model.generate_content("Hello, world!", stream=True)
    for chunk in response:
        if chunk.text:
            print(chunk.text, end="")
    print("\nSuccess!")
except Exception as e:
    print(f"Error: {e}")
    import traceback
    traceback.print_exc()
