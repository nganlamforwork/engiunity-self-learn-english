#!/usr/bin/env bash
#
# =============================================================================
#  CURL TEST SCRIPT – Auth APIs (real HTTP)
# =============================================================================

set -e
BASE="${BASE_URL:-http://localhost:8080}"
COOKIE_FILE="${TMPDIR:-/tmp}/engiunity-curl-auth-cookies.$$"
cleanup() { rm -f "$COOKIE_FILE"; }
trap cleanup EXIT

# --- Statistics & Helpers ---
TOTAL=0
PASSED=0
FAILED=0

check_result() {
    local code="$1"
    local expected="$2"
    local desc="$3"
    local body="$4"

    TOTAL=$((TOTAL + 1))
    
    # Check if actual code matches expected (supports multiple like "200 201")
    if [[ " $expected " =~ " $code " ]]; then
        echo "✅ [PASS] HTTP $code - $desc"
        PASSED=$((PASSED + 1))
    else
        echo "❌ [FAIL] HTTP $code (Expected $expected) - $desc"
        echo "   Response: $body"
        FAILED=$((FAILED + 1))
    fi
}

print_summary() {
    echo ""
    echo "=============================================="
    echo "  TEST SUMMARY"
    echo "=============================================="
    echo "  Total Tests: $TOTAL"
    echo "  Passed:      $PASSED"
    echo "  Failed:      $FAILED"
    echo "=============================================="
}

echo "=============================================="
echo "  Auth API – CURL tests (01-auth.md)"
echo "  Base URL: $BASE"
echo "=============================================="

# --- 0. Register Test User ---
echo ""
echo "[0] Setup: Register new user..."
RESP=$(curl -s -w "\n%{http_code}" -X POST "$BASE/users" \
  -H "Content-Type: application/json" \
  -d '{"name":"Curl Test User","email":"curltest@example.com","password":"test123"}')
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')

# Accept 201 (Created) or 400 (Already Exists)
check_result "$CODE" "201 400" "Register test user" "$BODY"

# --- 1. Login ---
echo ""
echo "[1] Application Login..."
RESP=$(curl -s -w "\n%{http_code}" -c "$COOKIE_FILE" -X POST "$BASE/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"curltest@example.com","password":"test123"}')
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
check_result "$CODE" "200" "Login with valid credentials" "(body hidden)"

ACCESS_TOKEN=$(echo "$BODY" | grep -o '"accessToken":"[^"]*"' | sed 's/"accessToken":"//;s/"//')
if [ -z "$ACCESS_TOKEN" ]; then
    echo "❌ [FAIL] Access Token missing from login response."
    FAILED=$((FAILED + 1))
else
    echo "   Token captured."
fi

# --- 2. Get Me (Protected) ---
echo ""
echo "[2] Get Current User (/auth/me)..."
if [ -n "$ACCESS_TOKEN" ]; then
  RESP=$(curl -s -w "\n%{http_code}" -X GET "$BASE/auth/me" -H "Authorization: Bearer $ACCESS_TOKEN")
  CODE=$(echo "$RESP" | tail -n 1)
  BODY=$(echo "$RESP" | sed '$d')
  check_result "$CODE" "200" "Get /auth/me with Valid Token" "$BODY"
else
  echo "⚠️ [SKIP] No access token available."
fi

# --- 3. Refresh Token ---
echo ""
echo "[3] Refresh Token..."
RESP=$(curl -s -w "\n%{http_code}" -b "$COOKIE_FILE" -X POST "$BASE/auth/refresh" -H "Content-Type: application/json")
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
check_result "$CODE" "200" "Refresh Access Token" "(body hidden)"

# --- 4. Login Missing Password ---
echo ""
echo "[4] Login Validation (Missing Data)..."
RESP=$(curl -s -w "\n%{http_code}" -X POST "$BASE/auth/login" \
    -H "Content-Type: application/json" -d '{"email":"curltest@example.com"}')
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
check_result "$CODE" "400" "Login validation error" "$BODY"

# --- 5. Login Short Password ---
echo ""
echo "[5] Login Validation (Short Password)..."
RESP=$(curl -s -w "\n%{http_code}" -X POST "$BASE/auth/login" \
    -H "Content-Type: application/json" \
    -d '{"email":"curltest@example.com","password":"123"}')
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
check_result "$CODE" "400" "Login password length check" "$BODY"

# --- 6. Bad Credentials ---
echo ""
echo "[6] Login Bad Credentials..."
RESP=$(curl -s -w "\n%{http_code}" -X POST "$BASE/auth/login" \
    -H "Content-Type: application/json" \
    -d '{"email":"curltest@example.com","password":"wrongpass"}')
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
check_result "$CODE" "401" "Login with wrong password" "$BODY"

# --- 7. Protected Route No Token ---
echo ""
echo "[7] Protected endpoint without token..."
RESP=$(curl -s -w "\n%{http_code}" -X GET "$BASE/auth/me")
CODE=$(echo "$RESP" | tail -n 1)
check_result "$CODE" "401" "Access /auth/me without token" "(empty)"

# --- 8. Refresh No Cookie ---
echo ""
echo "[8] Refresh without cookie..."
RESP=$(curl -s -w "\n%{http_code}" -X POST "$BASE/auth/refresh" -H "Content-Type: application/json")
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
check_result "$CODE" "401" "Refresh without cookie" "$BODY"

print_summary
