#!/usr/bin/env bash
#
# =============================================================================
#  CURL TEST SCRIPT – Auth APIs (real HTTP, not unit tests)
# =============================================================================
#
#  WHAT THIS DOES
#  --------------
#  Tests auth endpoints per docs/requirements/01-auth.md:
#    POST /auth/login   → access token in body + refresh token in cookie
#    POST /auth/refresh → new access token (uses cookie)
#    GET  /auth/me      → current user (Bearer token)
#  Plus error cases: validation (400), unauthorized (401).
#
#  EXPECTED RESPONSES (current API)
#  --------------------------------
#  POST /auth/login (200):
#    { "accessToken": "<jwt>" }
#    + Set-Cookie: refreshToken=...
#  POST /auth/login (401 bad credentials):
#    { "message": "Invalid email or password", "code": "INVALID_CREDENTIALS" }
#  POST /auth/login (400 validation):
#    { "message": "Validation failed", "code": "VALIDATION_ERROR", "errors": { "field": "..." } }
#  GET /auth/me (200): { "id", "name", "email", "createdAt", "role" }
#  GET /auth/me (401): { "message": "User not found or token invalid", "code": "UNAUTHORIZED" }
#  POST /auth/refresh (200): { "accessToken": "<jwt>" }
#  POST /auth/refresh (401): { "message": "...", "code": "REFRESH_TOKEN_INVALID" or "REFRESH_TOKEN_EXPIRED" }
#
#  PREREQUISITES: Backend running, JWT_SECRET set, MySQL + Flyway.
#  RUN: ./test/curl-test-auth.sh   or   BASE_URL=http://localhost:9090 ./test/curl-test-auth.sh
# =============================================================================

set -e
BASE="${BASE_URL:-http://localhost:8080}"
COOKIE_FILE="${TMPDIR:-/tmp}/engiunity-curl-test-cookies.$$"
cleanup() { rm -f "$COOKIE_FILE"; }
trap cleanup EXIT

echo "=============================================="
echo "  Auth API – CURL tests (01-auth.md)"
echo "  Base URL: $BASE"
echo "=============================================="

# --- [0] Register (uses POST /users; response now { "message", "data" }) ---
echo ""
echo "[0] POST /users (register) – create test user"
echo "     Expected: 201 + { \"message\": \"Registration successful\", \"data\": { id, name, email, ... } }"
echo "               or 400 + { \"message\": \"...\", \"code\": \"EMAIL_ALREADY_EXISTS\", \"errors\": { \"email\": \"...\" } }"
REG_RESP=$(curl -s -w "\n%{http_code}" -X POST "$BASE/users" \
  -H "Content-Type: application/json" \
  -d '{"name":"Curl Test User","email":"curltest@example.com","password":"test123"}')
REG_CODE=$(echo "$REG_RESP" | tail -n 1)
REG_BODY=$(echo "$REG_RESP" | sed '$d')
echo "     Response: HTTP $REG_CODE | body: ${REG_BODY:0:120}..."
[ "$REG_CODE" = "201" ] || [ "$REG_CODE" = "400" ] || echo "     WARNING: Expected 201 or 400."

# --- [1] Login – 200 + accessToken ---
echo ""
echo "[1] POST /auth/login – valid credentials"
echo "     Expected: 200 + { \"accessToken\": \"<jwt>\" } + Set-Cookie (refreshToken)"
LOGIN_RESP=$(curl -s -w "\n%{http_code}" -c "$COOKIE_FILE" -X POST "$BASE/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"curltest@example.com","password":"test123"}')
LOGIN_CODE=$(echo "$LOGIN_RESP" | tail -n 1)
LOGIN_BODY=$(echo "$LOGIN_RESP" | sed '$d')
echo "     Response: HTTP $LOGIN_CODE | body: ${LOGIN_BODY:0:100}..."
ACCESS_TOKEN=$(echo "$LOGIN_BODY" | grep -o '"accessToken":"[^"]*"' | sed 's/"accessToken":"//;s/"//')
[ -n "$ACCESS_TOKEN" ] && echo "     accessToken: ${ACCESS_TOKEN:0:50}..." || echo "     ERROR: No accessToken."

# --- [2] GET /auth/me – 200 + user ---
echo ""
echo "[2] GET /auth/me – with Bearer token"
echo "     Expected: 200 + { \"id\", \"name\", \"email\", \"createdAt\", \"role\" }"
if [ -n "$ACCESS_TOKEN" ]; then
  ME_RESP=$(curl -s -w "\n%{http_code}" -X GET "$BASE/auth/me" -H "Authorization: Bearer $ACCESS_TOKEN")
  ME_CODE=$(echo "$ME_RESP" | tail -n 1)
  ME_BODY=$(echo "$ME_RESP" | sed '$d')
  echo "     Response: HTTP $ME_CODE | body: $ME_BODY"
else
  echo "     SKIPPED (no token)"
fi

# --- [3] POST /auth/refresh – 200 + accessToken ---
echo ""
echo "[3] POST /auth/refresh – with cookie"
echo "     Expected: 200 + { \"accessToken\": \"<jwt>\" }"
REFRESH_RESP=$(curl -s -w "\n%{http_code}" -b "$COOKIE_FILE" -X POST "$BASE/auth/refresh" -H "Content-Type: application/json")
REFRESH_CODE=$(echo "$REFRESH_RESP" | tail -n 1)
REFRESH_BODY=$(echo "$REFRESH_RESP" | sed '$d')
echo "     Response: HTTP $REFRESH_CODE | body: ${REFRESH_BODY:0:80}..."

# --- [4–8] Error cases ---
echo ""
echo "[4] POST /auth/login – validation 400 (missing password)"
echo "     Expected: 400 + { \"message\": \"Validation failed\", \"errors\": { \"password\": \"...\" } }"
C4=$(curl -s -w "\n%{http_code}" -X POST "$BASE/auth/login" -H "Content-Type: application/json" -d '{"email":"curltest@example.com"}')
echo "     Response: HTTP $(echo "$C4" | tail -n 1)"

echo ""
echo "[5] POST /auth/login – validation 400 (password too short)"
echo "     Expected: 400 + errors.password"
C5=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/auth/login" -H "Content-Type: application/json" \
  -d '{"email":"curltest@example.com","password":"12345"}')
echo "     Response: HTTP $C5 (expected 400)"

echo ""
echo "[6] POST /auth/login – 401 bad credentials"
echo "     Expected: 401 + { \"message\": \"Invalid email or password\", \"code\": \"INVALID_CREDENTIALS\" }"
C6_RESP=$(curl -s -w "\n%{http_code}" -X POST "$BASE/auth/login" -H "Content-Type: application/json" \
  -d '{"email":"curltest@example.com","password":"wrongpass"}')
echo "     Response: $(echo "$C6_RESP" | tail -n 1) | body: $(echo "$C6_RESP" | sed '$d')"

echo ""
echo "[7] GET /auth/me – 401 without token"
echo "     Expected: 401"
C7=$(curl -s -o /dev/null -w "%{http_code}" -X GET "$BASE/auth/me")
echo "     Response: HTTP $C7 (expected 401)"

echo ""
echo "[8] POST /auth/refresh – 401 without cookie"
echo "     Expected: 401 + { \"message\": \"Refresh token is missing or invalid\", \"code\": \"REFRESH_TOKEN_INVALID\" }"
C8_RESP=$(curl -s -w "\n%{http_code}" -X POST "$BASE/auth/refresh" -H "Content-Type: application/json")
echo "     Response: HTTP $(echo "$C8_RESP" | tail -n 1) | body: $(echo "$C8_RESP" | sed '$d')"

echo ""
echo "=============================================="
echo "  Auth tests done. Expected: 200/201 success, 400 validation, 401 unauthorized."
echo "=============================================="
