import requests
import json
import time

BASE_URL = "http://127.0.0.1:8000"

def test_health():
    print(f"Testing {BASE_URL}/health...")
    try:
        response = requests.get(f"{BASE_URL}/health")
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
    except Exception as e:
        print(f"Health check failed: {e}")

def test_analyze():
    print(f"\nTesting {BASE_URL}/analyze...")
    payload = {
        "input_text": "The earth revolves around the sun.",
        "input_type": "text"
    }
    try:
        response = requests.post(f"{BASE_URL}/analyze", json=payload)
        print(f"Status Code: {response.status_code}")
        if response.status_code == 200:
            print("Response Snippet:", json.dumps(response.json(), indent=2)[:500])
        else:
            print("Error Response:", response.text)
    except Exception as e:
        print(f"Analyze request failed: {e}")

if __name__ == "__main__":
    # Wait a bit for server to start if run immediately
    time.sleep(2) 
    test_health()
    test_analyze()
