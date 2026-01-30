#!/usr/bin/env bash
#
# =============================================================================
#  CURL TEST SCRIPT – User management APIs (real HTTP, not unit tests)
# =============================================================================
#
#  WHAT THIS DOES
#  --------------
#  Tests user endpoints per docs/requirements/02-user.md (implemented criteria):
#    POST /users              – register
#    GET  /users              – list users (authenticated)
#    GET  /users/{id}         – get user by id
#    PUT  /users/{id}         – update profile
#    POST /users/{id}/change-password – change password
#    DELETE /users/{id}       – delete user
#  Plus error cases: 400 validation, 401 unauthenticated, 404 not found.
#
#  EXPECTED RESPONSES (current API – see 02-user.md)
#  --------------------------------
#  Success responses use: { "message": "<text>", "data": <resource> }.
#  Error responses use:   { "message": "<text>", "code": "<CODE>", "errors": { ... }? }.
#
#  | Action         | Method | Success (expected)                    | Error (expected)                          |
#  | Register       | POST   | 201 + message + data + Location       | 400 validation / EMAIL_ALREADY_EXISTS    |
#  | List users     | GET    | 200 + message + data (array)          | 401 unauthenticated                      |
#  | Get user       | GET    | 200 + message + data (user)           | 401, 404 USER_NOT_FOUND                   |
#  | Update profile | PUT    | 200 + message + data (user)           | 404, 403 (FORBIDDEN)                      |
#  | Change password| POST   | 200 + message                         | 401, 403 (FORBIDDEN), 400 (VALIDATION)    |
#  | Delete user    | DELETE | 200 + message                         | 404, 403 (ADMIN_ONLY or SELF_DELETE)      |
#
#  PREREQUISITES: Backend running, JWT_SECRET set, MySQL + Flyway.
#  NOTE: Access token is short-lived (~1 min). If a step returns 401, token may have expired; re-run or increase accessTokenExpiration in config.
#  RUN: ./test/curl-test-user.sh   or   BASE_URL=http://localhost:9090 ./test/curl-test-user.sh
# =============================================================================

set -e
BASE="${BASE_URL:-http://localhost:8080}"
COOKIE_FILE="${TMPDIR:-/tmp}/engiunity-curl-user-cookies.$$"
cleanup() { rm -f "$COOKIE_FILE"; }
trap cleanup EXIT

# Helper: extract JSON field (simple grep/sed; requires jq-free usage)
extract_json_field() { echo "$1" | grep -o "\"$2\":\"[^\"]*\"" | head -1 | sed "s/\"$2\":\"//;s/\"//"; }
extract_json_number() { echo "$1" | grep -o "\"$2\":[0-9]*" | head -1 | sed "s/\"$2\"://"; }

echo "=============================================="
echo "  User API – CURL tests (02-user.md)"
echo "  Base URL: $BASE"
echo "=============================================="

# --- Login to get token (reuse auth flow) ---
echo ""
echo "[Setup] POST /auth/login – get token for authenticated requests"
echo "        Expected: 200 + { \"accessToken\": \"...\" }"
LOGIN_RESP=$(curl -s -w "\n%{http_code}" -c "$COOKIE_FILE" -X POST "$BASE/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"curltest@example.com","password":"test123"}')
LOGIN_CODE=$(echo "$LOGIN_RESP" | tail -n 1)
LOGIN_BODY=$(echo "$LOGIN_RESP" | sed '$d')
ACCESS_TOKEN=$(echo "$LOGIN_BODY" | grep -o '"accessToken":"[^"]*"' | sed 's/"accessToken":"//;s/"//')
echo "        Response: HTTP $LOGIN_CODE | token present: $([ -n "$ACCESS_TOKEN" ] && echo yes || echo no)"
if [ -z "$ACCESS_TOKEN" ]; then
  echo "        ERROR: Need valid token. Run curl-test-auth.sh or ensure curltest@example.com exists."
  exit 1
fi

AUTH_HEADER="Authorization: Bearer $ACCESS_TOKEN"

# --- 1. Register – 201 + message + data + Location ---
echo ""
echo "[1] POST /users – register new user (unique email)"
echo "    Expected: 201 + { \"message\": \"Registration successful\", \"data\": { id, name, email, createdAt, role } } + Location: /users/{id}"
UNIQUE_EMAIL="curluser$(date +%s)@example.com"
REG_RESP=$(curl -s -w "\n%{http_code}" -X POST "$BASE/users" \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Curl User\",\"email\":\"$UNIQUE_EMAIL\",\"password\":\"test123\"}")
REG_CODE=$(echo "$REG_RESP" | tail -n 1)
REG_BODY=$(echo "$REG_RESP" | sed '$d')
echo "    Response: HTTP $REG_CODE | body: ${REG_BODY:0:100}..."
# Extract user id from response.data.id (nested in JSON)
USER_ID=$(echo "$REG_BODY" | grep -o '"id":[0-9]*' | head -1 | sed 's/"id"://')
if [ -z "$USER_ID" ]; then
  USER_ID=$(echo "$REG_BODY" | grep -o '"data":{[^}]*"id":[0-9]*' | grep -o '[0-9]*' | tail -1)
fi
echo "    Extracted user id: $USER_ID (used in next steps)"

# Login as the new user to be able to perform self-actions (Update/Change Password/Delete check)
echo ""
echo "[Setup 2] POST /auth/login – login as newly registered user"
NEW_LOGIN_RESP=$(curl -s -w "\n%{http_code}" -X POST "$BASE/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$UNIQUE_EMAIL\",\"password\":\"test123\"}")
NEW_LOGIN_CODE=$(echo "$NEW_LOGIN_RESP" | tail -n 1)
NEW_LOGIN_BODY=$(echo "$NEW_LOGIN_RESP" | sed '$d')
NEW_ACCESS_TOKEN=$(echo "$NEW_LOGIN_BODY" | grep -o '"accessToken":"[^"]*"' | sed 's/"accessToken":"//;s/"//')
echo "          Response: HTTP $NEW_LOGIN_CODE | new token present: $([ -n "$NEW_ACCESS_TOKEN" ] && echo yes || echo no)"

# Use original token (curltest) for Listing and Admin actions, but new token for Self actions
# Actually, let's keep AUTH_HEADER as the new user for the rest of the file
# and use ADMIN_AUTH_HEADER for things like deletion later if needed.
ORIGINAL_AUTH_HEADER="$AUTH_HEADER"
AUTH_HEADER="Authorization: Bearer $NEW_ACCESS_TOKEN"

# --- 2. Register – 400 duplicate email ---
echo ""
echo "[2] POST /users – duplicate email"
echo "    Expected: 400 + { \"message\": \"...\", \"code\": \"EMAIL_ALREADY_EXISTS\", \"errors\": { \"email\": \"...\" } }"
DUP_RESP=$(curl -s -w "\n%{http_code}" -X POST "$BASE/users" \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Other\",\"email\":\"$UNIQUE_EMAIL\",\"password\":\"test123\"}")
echo "    Response: HTTP $(echo "$DUP_RESP" | tail -n 1) | body: $(echo "$DUP_RESP" | sed '$d' | head -c 120)..."

# --- 3. Register – 400 validation (e.g. password too short) ---
echo ""
echo "[3] POST /users – validation 400 (password too short)"
echo "    Expected: 400 + { \"message\": \"Validation failed\", \"code\": \"VALIDATION_ERROR\", \"errors\": { \"password\": \"...\" } }"
VAL_RESP=$(curl -s -w "\n%{http_code}" -X POST "$BASE/users" \
  -H "Content-Type: application/json" \
  -d '{"name":"A","email":"val@example.com","password":"12345"}')
echo "    Response: HTTP $(echo "$VAL_RESP" | tail -n 1)"

# --- 4. List users – 200 + message + data ---
echo ""
echo "[4] GET /users – list users (authenticated)"
echo "    Expected: 200 + { \"message\": \"Users retrieved successfully\", \"data\": [ { id, name, email, createdAt, role }, ... ] }"
LIST_RESP=$(curl -s -w "\n%{http_code}" -X GET "$BASE/users" -H "$AUTH_HEADER")
echo "    Response: HTTP $(echo "$LIST_RESP" | tail -n 1) | body length: $(echo "$LIST_RESP" | sed '$d' | wc -c) chars"

# --- 5. List users – 401 without token ---
echo ""
echo "[5] GET /users – without token"
echo "    Expected: 401"
LIST_401=$(curl -s -o /dev/null -w "%{http_code}" -X GET "$BASE/users")
echo "    Response: HTTP $LIST_401 (expected 401)"

# --- 6. Get user – 200 + message + data ---
echo ""
echo "[6] GET /users/$USER_ID – get user by id"
echo "    Expected: 200 + { \"message\": \"User retrieved successfully\", \"data\": { id, name, email, createdAt, role } }"
GET_RESP=$(curl -s -w "\n%{http_code}" -X GET "$BASE/users/$USER_ID" -H "$AUTH_HEADER")
echo "    Response: HTTP $(echo "$GET_RESP" | tail -n 1) | body: $(echo "$GET_RESP" | sed '$d')"

# --- 7. Get user – 404 ---
echo ""
echo "[7] GET /users/999999 – user not found"
echo "    Expected: 404 + { \"message\": \"User not found\", \"code\": \"USER_NOT_FOUND\" }"
GET404_RESP=$(curl -s -w "\n%{http_code}" -X GET "$BASE/users/999999" -H "$AUTH_HEADER")
echo "    Response: HTTP $(echo "$GET404_RESP" | tail -n 1) | body: $(echo "$GET404_RESP" | sed '$d')"

# --- 8. Update profile – 200 + message + data ---
echo ""
echo "[8] PUT /users/$USER_ID – update profile (name)"
echo "    Expected: 200 + { \"message\": \"Profile updated successfully\", \"data\": { ... } }"
UPD_RESP=$(curl -s -w "\n%{http_code}" -X PUT "$BASE/users/$USER_ID" \
  -H "Content-Type: application/json" -H "$AUTH_HEADER" \
  -d '{"name":"Curl User Updated"}')
echo "    Response: HTTP $(echo "$UPD_RESP" | tail -n 1) | body: $(echo "$UPD_RESP" | sed '$d')"

# --- 8.1 Update profile (Authorization Check) ---
echo ""
echo "[8.1] PUT /users/1 (assuming user 1 exists) – unauthorized update (self-only)"
echo "    Expected: 403 + FORBIDDEN (if logged in user is not admin and ID != $USER_ID)"
# We will try to update another ID (assuming ID 1 exists and is not us)
# If ID 1 is us, this test might fail or skip.
if [ "$USER_ID" != "1" ]; then
  UPD403=$(curl -s -o /dev/null -w "%{http_code}" -X PUT "$BASE/users/1" \
    -H "Content-Type: application/json" -H "$AUTH_HEADER" \
    -d '{"name":"Hacker"}')
  echo "    Response: HTTP $UPD403 (expected 403 or 404 if user 1 missing)"
fi

# --- 9. Update profile – 404 ---
echo ""
echo "[9] PUT /users/999999 – user not found"
echo "    Expected: 404 + USER_NOT_FOUND"
UPD404=$(curl -s -o /dev/null -w "%{http_code}" -X PUT "$BASE/users/999999" \
  -H "Content-Type: application/json" -H "$AUTH_HEADER" \
  -d '{"name":"X"}')
echo "    Response: HTTP $UPD404 (expected 404)"

# --- 10. Change password – 200 + message ---
echo ""
echo "[10] POST /users/$USER_ID/change-password – change password"
echo "     Expected: 200 + { \"message\": \"Password changed successfully\" }"
CP_RESP=$(curl -s -w "\n%{http_code}" -X POST "$BASE/users/$USER_ID/change-password" \
  -H "Content-Type: application/json" -H "$AUTH_HEADER" \
  -d '{"oldPassword":"test123","newPassword":"newpass123"}')
echo "     Response: HTTP $(echo "$CP_RESP" | tail -n 1) | body: $(echo "$CP_RESP" | sed '$d')"

# --- 10.1 Change password (Authorization Check) ---
echo ""
echo "[10.1] POST /users/1/change-password – unauthorized change"
echo "     Expected: 403 + FORBIDDEN"
if [ "$USER_ID" != "1" ]; then
  CP403=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/users/1/change-password" \
    -H "Content-Type: application/json" -H "$AUTH_HEADER" \
    -d '{"oldPassword":"wrong","newPassword":"newpass123"}')
  echo "     Response: HTTP $CP403 (expected 403)"
fi

# --- 10.2 Change password (Validation Check) ---
echo ""
echo "[10.2] POST /users/$USER_ID/change-password – password too short"
echo "     Expected: 400 + VALIDATION_ERROR"
CP400=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/users/$USER_ID/change-password" \
  -H "Content-Type: application/json" -H "$AUTH_HEADER" \
  -d '{"oldPassword":"newpass123","newPassword":"123"}')
echo "     Response: HTTP $CP400 (expected 400)"

# --- 11. Change password – 401 wrong current password ---
echo ""
echo "[11] POST /users/$USER_ID/change-password – wrong current password"
echo "     Expected: 401 + { \"message\": \"Current password is incorrect\", \"code\": \"INVALID_CURRENT_PASSWORD\" }"
CP401_RESP=$(curl -s -w "\n%{http_code}" -X POST "$BASE/users/$USER_ID/change-password" \
  -H "Content-Type: application/json" -H "$AUTH_HEADER" \
  -d '{"oldPassword":"wrong","newPassword":"newpass123"}')
echo "     Response: HTTP $(echo "$CP401_RESP" | tail -n 1) | body: $(echo "$CP401_RESP" | sed '$d')"

# --- 12. Delete user (Self-deletion Check) ---
echo ""
echo "[12] DELETE /users/$USER_ID – self-deletion prevention"
echo "     Expected: 403 + SELF_DELETION_FORBIDDEN or FORBIDDEN"
SDEL_RESP=$(curl -s -w "\n%{http_code}" -X DELETE "$BASE/users/$USER_ID" -H "$AUTH_HEADER")
echo "     Response: HTTP $(echo "$SDEL_RESP" | tail -n 1) | body: $(echo "$SDEL_RESP" | sed '$d')"

# --- 12.1 Delete user (Admin only Check) ---
echo ""
echo "[12.1] DELETE /users/1 – non-admin deletion prevention"
echo "     Expected: 403 + FORBIDDEN"
# Assuming our current user is not admin
ADEL_RESP=$(curl -s -w "\n%{http_code}" -X DELETE "$BASE/users/1" -H "$AUTH_HEADER")
echo "     Response: HTTP $(echo "$ADEL_RESP" | tail -n 1) | body: $(echo "$ADEL_RESP" | sed '$d')"

# --- 12.2 Actual Soft-Delete (Admin required) ---
echo ""
echo "[12.2] DELETE /users/$USER_ID – actual soft-delete (using Admin login)"
echo "     Expected: 200 + User deleted successfully"

ADMIN_LOGIN_RESP=$(curl -s -w "\n%{http_code}" -X POST "$BASE/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}')
ADMIN_TOKEN=$(echo "$ADMIN_LOGIN_RESP" | sed '$d' | grep -o '"accessToken":"[^"]*"' | sed 's/"accessToken":"//;s/"//')
ADMIN_AUTH="Authorization: Bearer $ADMIN_TOKEN"

if [ -z "$ADMIN_TOKEN" ]; then
  echo "     FAILED: Could not login as admin."
else
  REAL_DEL_RESP=$(curl -s -w "\n%{http_code}" -X DELETE "$BASE/users/$USER_ID" -H "$ADMIN_AUTH")
  echo "     Response: HTTP $(echo "$REAL_DEL_RESP" | tail -n 1) | body: $(echo "$REAL_DEL_RESP" | sed '$d')"
fi

# --- 13. Get user after delete – 404 (Soft delete check) ---
echo ""
echo "[13] GET /users/$USER_ID – missing after soft-delete"
echo "     Expected: 404 + USER_NOT_FOUND"
GET_DEL_RESP=$(curl -s -w "\n%{http_code}" -X GET "$BASE/users/$USER_ID" -H "$AUTH_HEADER")
echo "     Response: HTTP $(echo "$GET_DEL_RESP" | tail -n 1) | body: $(echo "$GET_DEL_RESP" | sed '$d')"

# --- 14. Delete – 404 ---
echo ""
echo "[14] DELETE /users/999999 – user not found"
echo "     Expected: 404 + USER_NOT_FOUND"
DEL404=$(curl -s -o /dev/null -w "%{http_code}" -X DELETE "$BASE/users/999999" -H "$ADMIN_AUTH")
echo "     Response: HTTP $DEL404 (expected 404)"

echo ""
echo "=============================================="
echo "  User tests done. Expected: 200/201 success, 400 validation, 401/404 errors."
echo "  See docs/requirements/02-user.md for full contract."
echo "=============================================="
