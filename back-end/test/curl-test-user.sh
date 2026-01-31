#!/usr/bin/env bash
#
# =============================================================================
#  CURL TEST SCRIPT – User management APIs
# =============================================================================

set -e
BASE="${BASE_URL:-http://localhost:8080}"
COOKIE_FILE="${TMPDIR:-/tmp}/engiunity-curl-user-cookies.$$"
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
    
    # Check if actual code matches expected (supports passing multiple options like "200 201")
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
echo "  User API – CURL tests (02-user.md)"
echo "  Base URL: $BASE"
echo "=============================================="

# --- 1. Register User ---
echo ""
echo "[1] Register new user..."
UNIQUE_EMAIL="curluser$(date +%s)@example.com"
RESP=$(curl -s -w "\n%{http_code}" -X POST "$BASE/users" \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Curl User\",\"email\":\"$UNIQUE_EMAIL\",\"password\":\"test123\"}")
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')

check_result "$CODE" "201" "Register new user" "$BODY"

# Extract ID
USER_ID=$(echo "$BODY" | grep -o '"id":[0-9]*' | head -1 | sed 's/"id"://')
if [ -z "$USER_ID" ]; then
    USER_ID=$(echo "$BODY" | grep -o '"data":{[^}]*"id":[0-9]*' | grep -o '[0-9]*' | tail -1)
fi
echo "   User ID: $USER_ID"

# --- Setup 2: Login as New User ---
echo ""
echo "[Setup] Login as new user..."
RESP=$(curl -s -w "\n%{http_code}" -X POST "$BASE/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$UNIQUE_EMAIL\",\"password\":\"test123\"}")
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
USER_TOKEN=$(echo "$BODY" | grep -o '"accessToken":"[^"]*"' | sed 's/"accessToken":"//;s/"//')

if [ -n "$USER_TOKEN" ]; then
    echo "✅ [PASS] New user logged in."
    USER_AUTH="Authorization: Bearer $USER_TOKEN"
else
    echo "❌ [FAIL] Could not login as new user."
    exit 1
fi

AUTH_HEADER="$USER_AUTH"

# --- 2. Duplicate Email ---
echo ""
echo "[2] Duplicate email check..."
RESP=$(curl -s -w "\n%{http_code}" -X POST "$BASE/users" \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Other\",\"email\":\"$UNIQUE_EMAIL\",\"password\":\"test123\"}")
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
check_result "$CODE" "400" "Register duplicate email" "$BODY"

# --- 3. Validation Error ---
echo ""
echo "[3] Validation check (short password)..."
RESP=$(curl -s -w "\n%{http_code}" -X POST "$BASE/users" \
  -H "Content-Type: application/json" \
  -d '{"name":"A","email":"val@example.com","password":"123"}')
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
check_result "$CODE" "400" "Register invalid password" "$BODY"

# --- 4. List Users (Denied for Normal User) ---
echo ""
echo "[4] List users (Normal User)..."
echo "    Expected: 403 Forbidden or 404 (endpoint moved to /admin)"
RESP=$(curl -s -w "\n%{http_code}" -X GET "$BASE/users" -H "$USER_AUTH")
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
# Since the mapping for GET /users was removed from UserController, it might 405 (method not allowed) if another POST /users exists, or 404 if no GET /users exists at all.
# In our case, UserController only has GET {id} and GET {id}/profile and POST and PUT {id} and password change.
# So GET /users should return 405 or 404.
check_result "$CODE" "404 405" "Normal user cannot list users" "$BODY"

# --- 5. Get My Info ---
echo ""
echo "[5] Get self user detail..."
RESP=$(curl -s -w "\n%{http_code}" -X GET "$BASE/users/$USER_ID" -H "$AUTH_HEADER")
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
check_result "$CODE" "200" "Show self info" "$BODY"

# --- 6. Get My Profile ---
echo ""
echo "[6] Get self profile detail..."
RESP=$(curl -s -w "\n%{http_code}" -X GET "$BASE/users/$USER_ID/profile" -H "$AUTH_HEADER")
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
check_result "$CODE" "200" "Show self profile" "$BODY"

# --- 7. Update My Profile ---
echo ""
echo "[7] Update Self Profile..."
RESP=$(curl -s -w "\n%{http_code}" -X PUT "$BASE/users/$USER_ID" \
  -H "Content-Type: application/json" -H "$AUTH_HEADER" \
  -d '{
    "name":"Updated Name",
    "profile": {
      "bio":"I updated my bio",
      "phoneNumber":"+987654321"
    }
  }')
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
check_result "$CODE" "200" "Self update profile" "$BODY"

# --- 8. Prevent Updating Others ---
echo ""
echo "[8] Access Control: Prevent updating others..."
# Assuming user 1 exists and is not us
RESP=$(curl -s -w "\n%{http_code}" -X PUT "$BASE/users/1" \
  -H "Content-Type: application/json" -H "$AUTH_HEADER" \
  -d '{"name":"Hacker"}')
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
check_result "$CODE" "403" "Cannot update other users" "$BODY"

# --- 9. Change Password ---
echo ""
echo "[9] Change password..."
RESP=$(curl -s -w "\n%{http_code}" -X POST "$BASE/users/$USER_ID/change-password" \
  -H "Content-Type: application/json" -H "$AUTH_HEADER" \
  -d '{"oldPassword":"test123","newPassword":"newpass123"}')
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
check_result "$CODE" "200" "Self change password" "$BODY"

# --- 10. Self-Deletion (Denied in UserController) ---
echo ""
echo "[10] Self-deletion check (Should be Denied)..."
RESP=$(curl -s -w "\n%{http_code}" -X DELETE "$BASE/users/$USER_ID" -H "$AUTH_HEADER")
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
# We removed the DELETE endpoint from UserController, so this should 404 or 405.
check_result "$CODE" "404 405" "User cannot delete themselves via /users" "$BODY"

print_summary
