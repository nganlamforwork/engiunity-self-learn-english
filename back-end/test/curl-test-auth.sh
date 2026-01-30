#!/usr/bin/env bash
#
# =============================================================================
#  CURL TEST SCRIPT – Auth APIs (real HTTP, not unit tests)
# =============================================================================
#
#  WHAT THIS DOES
#  --------------
#  This script hits the running backend with real curl requests to check that
#  the auth endpoints behave as in docs/requirements/01-auth.md:
#    - POST /auth/login   → access token + refresh cookie
#    - POST /auth/refresh  → new access token (uses cookie)
#    - GET  /auth/me      → current user (uses Bearer token)
#  It also tests error cases: validation (400) and unauthorized (401).
#
#  PREREQUISITES (run these first)
#  --------------------------------
#  1. Backend is running, e.g.:
#       cd back-end && ./mvnw spring-boot:run
#  2. JWT_SECRET is set (e.g. in .env or export JWT_SECRET=your-secret).
#  3. MySQL is up and the app has run Flyway (enginuity DB exists).
#
#  HOW TO RUN
#  ----------
#  From the back-end directory:
#    ./test/curl-test-auth.sh
#  Or from repo root:
#    ./back-end/test/curl-test-auth.sh
#
#  Optional: use another base URL:
#    BASE_URL=http://localhost:9090 ./test/curl-test-auth.sh
#
# =============================================================================

set -e
BASE="${BASE_URL:-http://localhost:8080}"
COOKIE_FILE="${TMPDIR:-/tmp}/engiunity-curl-test-cookies.$$"

# Clean up cookie file on exit (success or failure)
cleanup() { rm -f "$COOKIE_FILE"; }
trap cleanup EXIT

echo "=============================================="
echo "  Auth API – CURL tests (real HTTP)"
echo "  Base URL: $BASE"
echo "=============================================="

# -----------------------------------------------------------------------------
#  STEP 0: Register a user (so we have credentials to login with)
#  If the user already exists we get 400; that's fine, we continue.
# -----------------------------------------------------------------------------
echo ""
echo "[0] POST /users (register) – create test user if not exists"
REG_RESP=$(curl -s -w "\n%{http_code}" -X POST "$BASE/users" \
  -H "Content-Type: application/json" \
  -d '{"name":"Curl Test User","email":"curltest@example.com","password":"test123"}')
REG_CODE=$(echo "$REG_RESP" | tail -n 1)
REG_BODY=$(echo "$REG_RESP" | sed '$d')
echo "     Response body: ${REG_BODY:0:80}..."
echo "     HTTP status:   $REG_CODE (201 = created, 400 = already exists)"
if [ "$REG_CODE" != "201" ] && [ "$REG_CODE" != "400" ]; then
  echo "     WARNING: Expected 201 or 400. Is the server running at $BASE?"
fi

# -----------------------------------------------------------------------------
#  STEP 1: Login with email + password
#  Expect: 200, body { "accessToken": "..." }, Set-Cookie: refreshToken
# -----------------------------------------------------------------------------
echo ""
echo "[1] POST /auth/login – valid credentials"
LOGIN_RESP=$(curl -s -w "\n%{http_code}" -c "$COOKIE_FILE" -X POST "$BASE/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"curltest@example.com","password":"test123"}')
LOGIN_CODE=$(echo "$LOGIN_RESP" | tail -n 1)
LOGIN_BODY=$(echo "$LOGIN_RESP" | sed '$d')
echo "     Response body: ${LOGIN_BODY:0:100}..."
echo "     HTTP status:   $LOGIN_CODE (expected 200)"

# Extract accessToken for later use (Bearer token for /auth/me)
ACCESS_TOKEN=$(echo "$LOGIN_BODY" | grep -o '"accessToken":"[^"]*"' | sed 's/"accessToken":"//;s/"//')
if [ -z "$ACCESS_TOKEN" ]; then
  echo "     ERROR: No accessToken in response. Login may have failed."
else
  echo "     accessToken:   ${ACCESS_TOKEN:0:50}..."
fi

# -----------------------------------------------------------------------------
#  STEP 2: Get current user (Me) with Bearer token
#  Expect: 200, body { id, name, email, createdAt, role }
# -----------------------------------------------------------------------------
echo ""
echo "[2] GET /auth/me – with Bearer token"
if [ -n "$ACCESS_TOKEN" ]; then
  ME_RESP=$(curl -s -w "\n%{http_code}" -X GET "$BASE/auth/me" \
    -H "Authorization: Bearer $ACCESS_TOKEN")
  ME_CODE=$(echo "$ME_RESP" | tail -n 1)
  ME_BODY=$(echo "$ME_RESP" | sed '$d')
  echo "     Response body: $ME_BODY"
  echo "     HTTP status:   $ME_CODE (expected 200)"
else
  echo "     SKIPPED (no access token from login)"
fi

# -----------------------------------------------------------------------------
#  STEP 3: Refresh – exchange refresh cookie for new access token
#  Expect: 200, body { "accessToken": "..." } (cookie sent automatically)
# -----------------------------------------------------------------------------
echo ""
echo "[3] POST /auth/refresh – with refresh cookie"
REFRESH_RESP=$(curl -s -w "\n%{http_code}" -b "$COOKIE_FILE" -X POST "$BASE/auth/refresh" \
  -H "Content-Type: application/json")
REFRESH_CODE=$(echo "$REFRESH_RESP" | tail -n 1)
REFRESH_BODY=$(echo "$REFRESH_RESP" | sed '$d')
echo "     Response body: ${REFRESH_BODY:0:100}..."
echo "     HTTP status:   $REFRESH_CODE (expected 200)"

# -----------------------------------------------------------------------------
#  STEP 4: Error cases – validation (400) and unauthorized (401)
# -----------------------------------------------------------------------------
echo ""
echo "[4] POST /auth/login – validation 400 (missing password)"
C4=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"curltest@example.com"}')
echo "     HTTP status:   $C4 (expected 400)"

echo ""
echo "[5] POST /auth/login – validation 400 (password too short)"
C5=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"curltest@example.com","password":"12345"}')
echo "     HTTP status:   $C5 (expected 400)"

echo ""
echo "[6] POST /auth/login – 401 bad credentials (wrong password)"
C6=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"curltest@example.com","password":"wrongpass"}')
echo "     HTTP status:   $C6 (expected 401)"

echo ""
echo "[7] GET /auth/me – 401 without token"
C7=$(curl -s -o /dev/null -w "%{http_code}" -X GET "$BASE/auth/me")
echo "     HTTP status:   $C7 (expected 401)"

echo ""
echo "[8] POST /auth/refresh – 401 without cookie"
C8=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/auth/refresh" -H "Content-Type: application/json")
echo "     HTTP status:   $C8 (expected 401)"

# -----------------------------------------------------------------------------
#  Summary
# -----------------------------------------------------------------------------
echo ""
echo "=============================================="
echo "  Done. Check the HTTP status lines above."
echo "  Expected: 200 for success, 400 for validation, 401 for unauthorized."
echo "=============================================="
