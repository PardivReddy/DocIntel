import requests

payload = {
    "model": "mistral",
    "messages": [
        {"role": "user", "content": "Say hello in one short sentence."}
    ],
    "stream": False
}

r = requests.post("http://localhost:11434/api/chat", json=payload, timeout=60)
    
print("Status:", r.status_code)
print("Response:", r.text)