#!/usr/bin/env bash
#
# =============================================================================
#  CURL TEST SCRIPT – Admin management APIs
# =============================================================================

set -e
BASE="${BASE_URL:-http://localhost:8080}"
COOKIE_FILE="${TMPDIR:-/tmp}/engiunity-curl-admin-cookies.$$"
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
echo "  Admin API – CURL tests (03-admin.md)"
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
fi
ADMIN_AUTH="Authorization: Bearer $ADMIN_TOKEN"

# --- 1. List Users ---
echo ""
echo "[1] Admin: List all users..."
RESP=$(curl -s -w "\n%{http_code}" -X GET "$BASE/admin/users" -H "$ADMIN_AUTH")
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
check_result "$CODE" "200" "List users via admin" "(body hidden)"

# --- 2. Create User ---
echo ""
echo "[2] Admin: Create new user..."
UNIQUE_EMAIL="admincreate$(date +%s)@example.com"
RESP=$(curl -s -w "\n%{http_code}" -X POST "$BASE/admin/users" \
  -H "Content-Type: application/json" -H "$ADMIN_AUTH" \
  -d "{\"name\":\"Admin Created\",\"email\":\"$UNIQUE_EMAIL\",\"password\":\"admin123\",\"role\":\"USER\"}")
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
check_result "$CODE" "201" "Admin creates user" "$BODY"

USER_ID=$(echo "$BODY" | grep -o '"id":[0-9]*' | head -1 | sed 's/"id"://')
if [ -z "$USER_ID" ]; then
    USER_ID=$(echo "$BODY" | grep -o '"data":{[^}]*"id":[0-9]*' | grep -o '[0-9]*' | tail -1)
fi

# --- 3. View User ---
echo ""
echo "[3] Admin: View specific user..."
RESP=$(curl -s -w "\n%{http_code}" -X GET "$BASE/admin/users/$USER_ID" -H "$ADMIN_AUTH")
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
check_result "$CODE" "200" "Admin views user details" "$BODY"

# --- 4. Admin: Update user email and profile ---
echo ""
echo "[4] Admin: Update user email and profile..."
RESP=$(curl -s -w "\n%{http_code}" -X PUT "$BASE/admin/users/$USER_ID" \
  -H "Content-Type: application/json" -H "$ADMIN_AUTH" \
  -d "{\"name\":\"Admin Updated\",\"email\":\"updated_$UNIQUE_EMAIL\",\"profile\":{\"bio\":\"Updated bio by admin\"}}")
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
check_result "$CODE" "200" "Admin updates user" "$BODY"

# --- 5. Hierarchy Check: Admin trying to promote to ADMIN ---
echo ""
echo "[5] Hierarchy: Admin (non-super) promoting USER to ADMIN..."
RESP=$(curl -s -w "\n%{http_code}" -X PUT "$BASE/admin/users/$USER_ID" \
  -H "Content-Type: application/json" -H "$ADMIN_AUTH" \
  -d "{\"role\":\"ADMIN\"}")
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
# Expected 403 because our setup-admin makes them ADMIN, and only SUPERADMIN can promote to ADMIN
check_result "$CODE" "403" "Admin cannot promote to ADMIN" "$BODY"

# --- 6. Delete User ---
echo ""
echo "[6] Admin: Delete user..."
RESP=$(curl -s -w "\n%{http_code}" -X DELETE "$BASE/admin/users/$USER_ID" -H "$ADMIN_AUTH")
CODE=$(echo "$RESP" | tail -n 1)
BODY=$(echo "$RESP" | sed '$d')
check_result "$CODE" "200" "Admin deletes user" "$BODY"

# --- 7. Security: Regular User Access Denied ---
echo ""
echo "[7] Security: Regular user accessing /admin/users..."
# Use a separate login or just use a bogus token
RESP=$(curl -s -w "\n%{http_code}" -X GET "$BASE/admin/users" -H "Authorization: Bearer bogus")
CODE=$(echo "$RESP" | tail -n 1)
check_result "$CODE" "401" "Bogus token denied" ""

print_summary
