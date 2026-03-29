import requests
import json
import sys

BASE_URL = "http://127.0.0.1:8000"
API_V1 = f"{BASE_URL}/api/v1"

def test_endpoint(name, method, url, data=None):
    print(f"Testing {name} ({method} {url})...")
    try:
        if method == "GET":
            response = requests.get(url, timeout=10)
        elif method == "POST":
            response = requests.post(url, json=data, timeout=10)
        
        print(f"  Status: {response.status_code}")
        if response.status_code == 200:
            print(f"  Success: {json.dumps(response.json(), indent=2)[:200]}...")
            return True
        else:
            print(f"  Error: {response.text}")
            return False
    except Exception as e:
        print(f"  Connection Failed: {e}")
        return False

def run_tests():
    all_ok = True
    
    # 1. Root
    all_ok &= test_endpoint("Root", "GET", BASE_URL)
    
    # 2. Users
    all_ok &= test_endpoint("List Users", "GET", f"{API_V1}/users/")
    all_ok &= test_endpoint("Get Me", "GET", f"{API_V1}/users/me")
    
    # 3. Portfolio
    all_ok &= test_endpoint("List Portfolios", "GET", f"{API_V1}/portfolio/")
    all_ok &= test_endpoint("Get Retail Portfolio", "GET", f"{API_V1}/portfolio/retail_investor")
    
    # 4. Chat (Simpler message to avoid full agent run issues if keys are missing)
    chat_payload = {
        "message": "Hello",
        "role": "retail_investor",
        "history": []
    }
    all_ok &= test_endpoint("Chat API", "POST", f"{API_V1}/chat", data=chat_payload)
    
    if all_ok:
        print("\nAll endpoints tested successfully!")
    else:
        print("\nSome endpoints failed.")

if __name__ == "__main__":
    run_tests()
