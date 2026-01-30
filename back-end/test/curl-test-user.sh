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

# --- Setup: Admin Login ---
echo ""
echo "[Setup] Login as Admin..."
RESP=$(curl -s -w "\n%{http_code}" -c "$COOKIE_FILE" -X POST "$BASE/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}')
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
ADMIN_TOKEN=$(echo "$BODY" | grep -o '"accessToken":"[^"]*"' | sed 's/"accessToken":"//;s/"//')

if [ -z "$ADMIN_TOKEN" ]; then
    echo "❌ [FAIL] Could not login as Admin. Run ./test/setup-admin.sh first."
    exit 1
else
    echo "✅ [PASS] Admin logged in."
fi

ADMIN_AUTH="Authorization: Bearer $ADMIN_TOKEN"
AUTH_HEADER="$ADMIN_AUTH" # Default to admin for listing, overridden later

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
fi

# Set context to User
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

# --- 4. List Users (Limited Access) ---
echo ""
echo "[4] List users (Normal User)..."
echo "    Expected: 403 Forbidden"
RESP=$(curl -s -w "\n%{http_code}" -X GET "$BASE/users" -H "$USER_AUTH")
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
check_result "$CODE" "403" "Prevent normal user from listing" "$BODY"

# --- 4.1 List Users (Admin Access) ---
echo ""
echo "[4.1] List users (Admin)..."
echo "      Expected: 200 OK"
RESP=$(curl -s -w "\n%{http_code}" -X GET "$BASE/users" -H "$ADMIN_AUTH")
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
check_result "$CODE" "200" "Admin can list users" "(body hidden, length: ${#BODY})"

# --- 5. List Users (Unauthenticated) ---
echo ""
echo "[5] List users (No Token)..."
RESP=$(curl -s -o /dev/null -w "%{http_code}" -X GET "$BASE/users")
check_result "$RESP" "401" "List users without token" ""

# --- 6. Get User ---
echo ""
echo "[6] Get user by ID..."
RESP=$(curl -s -w "\n%{http_code}" -X GET "$BASE/users/$USER_ID" -H "$AUTH_HEADER")
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
check_result "$CODE" "200" "Get user detail" "$BODY"

# --- 6.1 Get Profile ---
echo ""
echo "[6.1] Get profile by ID..."
RESP=$(curl -s -w "\n%{http_code}" -X GET "$BASE/users/$USER_ID/profile" -H "$AUTH_HEADER")
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
check_result "$CODE" "200" "Get profile detail" "$BODY"

# --- 7. Get User 404 ---
echo ""
echo "[7] Get non-existent user..."
RESP=$(curl -s -w "\n%{http_code}" -X GET "$BASE/users/999999" -H "$AUTH_HEADER")
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
check_result "$CODE" "404" "Get missing user" "$BODY"

# --- 8. Update Profile ---
echo ""
echo "[8] Update Profile..."
RESP=$(curl -s -w "\n%{http_code}" -X PUT "$BASE/users/$USER_ID" \
  -H "Content-Type: application/json" -H "$AUTH_HEADER" \
  -d '{
    "name":"Curl User Full Update",
    "bio":"Hello, I am a test user.",
    "phoneNumber":"+123456789",
    "dateOfBirth":"1995-05-15",
    "addresses":"123 Test St, Silicon Valley",
    "avatarUrl":"https://example.com/avatar.png",
    "preferences":{"theme":"dark","notifications":true}
  }')
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
check_result "$CODE" "200" "Update profile" "$BODY"

# --- 8.1 Unauthorized Update ---
echo ""
echo "[8.1] Unauthorized Update check..."
# Try to update ID 1 (Admin) using User token
if [ "$USER_ID" != "1" ]; then
    RESP=$(curl -s -w "\n%{http_code}" -X PUT "$BASE/users/1" \
        -H "Content-Type: application/json" -H "$AUTH_HEADER" \
        -d '{"name":"Hacker"}')
    CODE=$(echo "$RESP" | tail -n 1)
    BODY=$(echo "$RESP" | sed '$d')
    check_result "$CODE" "403 404" "Prevent updating others" "$BODY"
fi

# --- 9. Update 404 ---
echo ""
echo "[9] Update non-existent user..."
RESP=$(curl -s -w "\n%{http_code}" -X PUT "$BASE/users/999999" \
  -H "Content-Type: application/json" -H "$AUTH_HEADER" \
  -d '{"name":"X"}')
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
check_result "$CODE" "404" "Update missing user" "$BODY"

# --- 10. Change Password ---
echo ""
echo "[10] Change password..."
RESP=$(curl -s -w "\n%{http_code}" -X POST "$BASE/users/$USER_ID/change-password" \
  -H "Content-Type: application/json" -H "$AUTH_HEADER" \
  -d '{"oldPassword":"test123","newPassword":"newpass123"}')
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
check_result "$CODE" "200" "Change password" "$BODY"

# --- 10.1 Unauthorized Password Change ---
echo ""
echo "[10.1] Unauthorized Password check..."
if [ "$USER_ID" != "1" ]; then
    RESP=$(curl -s -w "\n%{http_code}" -X POST "$BASE/users/1/change-password" \
        -H "Content-Type: application/json" -H "$AUTH_HEADER" \
        -d '{"oldPassword":"wrong","newPassword":"newpass123"}')
    CODE=$(echo "$RESP" | tail -n 1)
    BODY=$(echo "$RESP" | sed '$d')
    check_result "$CODE" "403" "Prevent changing others password" "$BODY"
fi

# --- 10.2 Invalid Password Change ---
echo ""
echo "[10.2] Validation Password check..."
RESP=$(curl -s -w "\n%{http_code}" -X POST "$BASE/users/$USER_ID/change-password" \
  -H "Content-Type: application/json" -H "$AUTH_HEADER" \
  -d '{"oldPassword":"newpass123","newPassword":"123"}')
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
check_result "$CODE" "400" "Password validation check" "$BODY"

# --- 11. Wrong Old Password ---
echo ""
echo "[11] Wrong old password..."
RESP=$(curl -s -w "\n%{http_code}" -X POST "$BASE/users/$USER_ID/change-password" \
  -H "Content-Type: application/json" -H "$AUTH_HEADER" \
  -d '{"oldPassword":"wrong","newPassword":"newpass123"}')
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
check_result "$CODE" "401" "Current password check" "$BODY"

# --- 12. Self-Deletion ---
echo ""
echo "[12] Self-deletion check..."
RESP=$(curl -s -w "\n%{http_code}" -X DELETE "$BASE/users/$USER_ID" -H "$AUTH_HEADER")
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
check_result "$CODE" "403" "Prevent self-deletion" "$BODY"

# --- 12.1 Unauthorized Deletion ---
echo ""
echo "[12.1] Non-admin deletion check..."
RESP=$(curl -s -w "\n%{http_code}" -X DELETE "$BASE/users/1" -H "$AUTH_HEADER")
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
check_result "$CODE" "403" "Prevent non-admin deletion" "$BODY"

# --- 12.2 Actual Soft Delete (Admin) ---
echo ""
echo "[12.2] Actual Soft-Delete (Admin)..."
RESP=$(curl -s -w "\n%{http_code}" -X DELETE "$BASE/users/$USER_ID" -H "$ADMIN_AUTH")
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
check_result "$CODE" "200" "Admin deletes user" "$BODY"

# --- 13. Get User After Delete ---
echo ""
echo "[13] Verify Soft-Delete..."
RESP=$(curl -s -w "\n%{http_code}" -X GET "$BASE/users/$USER_ID" -H "$ADMIN_AUTH")
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
check_result "$CODE" "404" "User not found after delete" "$BODY"

# --- 14. Delete 404 ---
echo ""
echo "[14] Delete non-existent..."
RESP=$(curl -s -w "\n%{http_code}" -X DELETE "$BASE/users/999999" -H "$ADMIN_AUTH")
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
check_result "$CODE" "404" "Delete missing user" "$BODY"

print_summary
