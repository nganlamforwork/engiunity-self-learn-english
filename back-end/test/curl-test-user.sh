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
#  | Update profile | PUT    | 200 + message + data (user)           | 404 USER_NOT_FOUND                       |
#  | Change password| POST   | 200 + message                         | 401 INVALID_CURRENT_PASSWORD, 404        |
#  | Delete user    | DELETE | 200 + message                         | 404 USER_NOT_FOUND                       |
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

# --- 11. Change password – 401 wrong current password ---
echo ""
echo "[11] POST /users/$USER_ID/change-password – wrong current password"
echo "     Expected: 401 + { \"message\": \"Current password is incorrect\", \"code\": \"INVALID_CURRENT_PASSWORD\" }"
CP401_RESP=$(curl -s -w "\n%{http_code}" -X POST "$BASE/users/$USER_ID/change-password" \
  -H "Content-Type: application/json" -H "$AUTH_HEADER" \
  -d '{"oldPassword":"wrong","newPassword":"newpass123"}')
echo "     Response: HTTP $(echo "$CP401_RESP" | tail -n 1) | body: $(echo "$CP401_RESP" | sed '$d')"

# --- 12. Delete user – 200 + message ---
echo ""
echo "[12] DELETE /users/$USER_ID – delete user"
echo "     Expected: 200 + { \"message\": \"User deleted successfully\" }"
DEL_RESP=$(curl -s -w "\n%{http_code}" -X DELETE "$BASE/users/$USER_ID" -H "$AUTH_HEADER")
echo "     Response: HTTP $(echo "$DEL_RESP" | tail -n 1) | body: $(echo "$DEL_RESP" | sed '$d')"

# --- 13. Get user after delete – 404 ---
echo ""
echo "[13] GET /users/$USER_ID – after delete (not found)"
echo "     Expected: 404 + USER_NOT_FOUND"
GET_DEL_RESP=$(curl -s -w "\n%{http_code}" -X GET "$BASE/users/$USER_ID" -H "$AUTH_HEADER")
echo "     Response: HTTP $(echo "$GET_DEL_RESP" | tail -n 1) | body: $(echo "$GET_DEL_RESP" | sed '$d')"

# --- 14. Delete – 404 ---
echo ""
echo "[14] DELETE /users/999999 – user not found"
echo "     Expected: 404 + USER_NOT_FOUND"
DEL404=$(curl -s -o /dev/null -w "%{http_code}" -X DELETE "$BASE/users/999999" -H "$AUTH_HEADER")
echo "     Response: HTTP $DEL404 (expected 404)"

echo ""
echo "=============================================="
echo "  User tests done. Expected: 200/201 success, 400 validation, 401/404 errors."
echo "  See docs/requirements/02-user.md for full contract (update when backlog done)."
echo "=============================================="
