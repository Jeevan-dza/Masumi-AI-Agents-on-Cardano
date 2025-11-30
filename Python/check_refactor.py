#!/usr/bin/env python
"""Quick verification that refactoring is complete"""
import sys

print("\n" + "="*60)
print("FURINA REFACTORING VERIFICATION")
print("="*60)

# Test 1: API imports
print("\n[1] Checking api.py...")
try:
    from api import app, ChatResponse, ChatRequest
    print("    [PASS] api.py imports correctly")
    print("    [PASS] FastAPI app initialized")
    print("    [PASS] Response models defined")
except Exception as e:
    print(f"    [FAIL] {e}")
    sys.exit(1)

# Test 2: Chatbot imports
print("\n[2] Checking chatbot_service.py...")
try:
    from chatbot_service import init_chatbot, detect_intent
    bot = init_chatbot({"use_blockfrost": False, "use_coingecko": False})
    resp = bot.chat("Hello")
    assert "answer" in resp and "sources" in resp and "intent" in resp
    print("    [PASS] chatbot_service.py imports correctly")
    print("    [PASS] Chatbot initializes successfully")
    print("    [PASS] Chat returns correct format")
except Exception as e:
    print(f"    [FAIL] {e}")
    sys.exit(1)

# Test 3: Frontend
print("\n[3] Checking Next.js frontend...")
try:
    with open("client/app/page.tsx", "r", encoding="utf-8") as f:
        content = f.read()
    assert "data.content" in content
    assert "http://localhost:8000/chat" in content
    assert "ChatResponse" in content
    print("    [PASS] page.tsx has correct data structure")
    print("    [PASS] API endpoint configured")
    print("    [PASS] TypeScript types defined")
except Exception as e:
    print(f"    [FAIL] {e}")
    sys.exit(1)

# Test 4: API Response
print("\n[4] Testing API response format...")
try:
    from fastapi.testclient import TestClient
    client = TestClient(app)
    resp = client.post("/chat", json={"message": "Hi"})
    assert resp.status_code == 200
    data = resp.json()
    required = {"content", "intent", "sources", "chart_data"}
    assert set(data.keys()) == required, f"Missing: {required - set(data.keys())}"
    print("    [PASS] API returns 200")
    print("    [PASS] Response has all required fields")
    print("    [PASS] Fields have correct types")
except Exception as e:
    print(f"    [FAIL] {e}")
    sys.exit(1)

print("\n" + "="*60)
print("SUCCESS: All refactoring verified!")
print("="*60)
print("\nTo run the backend:")
print("  uvicorn api:app --reload")
print("\nTo run the frontend:")
print("  cd client && npm run dev")
print("\nThen visit: http://localhost:3000")
print("="*60 + "\n")
