#!/usr/bin/env bash
# Run this script when the backend is running on http://localhost:8080
# Requires: JWT_SECRET set, MySQL with enginuity DB, backend started (./mvnw spring-boot:run)

set -e
BASE="${BASE_URL:-http://localhost:8080}"

echo "=== Testing Backend APIs at $BASE ==="

# 1. Register user
echo ""
echo "1. POST /users (register)"
REG=$(curl -s -X POST "$BASE/users" -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test'$(date +%s)'@example.com","password":"test123"}')
echo "$REG" | head -c 200
CODE=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/users" -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test'$(date +%s)'@example.com","password":"test123"}')
echo " -> HTTP $CODE (expected 201)"

# 2. Login
echo ""
echo "2. POST /auth/login"
LOGIN=$(curl -s -X POST "$BASE/auth/login" -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"wrong"}')
CODE=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/auth/login" -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"wrong"}')
echo "   (wrong password) -> HTTP $CODE (expected 401)"

# 3. Unauthenticated /users
echo ""
echo "3. GET /users (no token)"
CODE=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/users")
echo "   -> HTTP $CODE (expected 401)"

# 4. Admin without token
echo ""
echo "4. GET /admin/hello (no token)"
CODE=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/admin/hello")
echo "   -> HTTP $CODE (expected 401)"

echo ""
echo "=== Quick sanity check done. For full flow: register a user, then login with that user's email/password, then use the returned token in Authorization: Bearer <token> for /users and /auth/me ==="
