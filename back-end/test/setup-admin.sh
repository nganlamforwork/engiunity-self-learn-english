#!/bin/bash

# Configuration
BASE_URL="http://localhost:8080"
ADMIN_EMAIL="admin@example.com"
ADMIN_PASS="admin123"
DB_PASS="21042003"

echo "Checking if Admin user exists..."

# Try to login to check if exists
LOGIN_CODE=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$ADMIN_EMAIL\",\"password\":\"$ADMIN_PASS\"}")

if [ "$LOGIN_CODE" == "200" ]; then
    echo "Admin already exists and login works."
else
    echo "Admin not found or login failed. Registering..."
    REG_CODE=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE_URL/users" \
      -H "Content-Type: application/json" \
      -d "{\"name\":\"Admin User\",\"email\":\"$ADMIN_EMAIL\",\"password\":\"$ADMIN_PASS\"}")
    
    if [ "$REG_CODE" == "201" ]; then
        echo "Registration successful. Promoting to ADMIN in database..."
        mysql -u root -p$DB_PASS -e "UPDATE enginuity.users SET role = 'ADMIN' WHERE email = '$ADMIN_EMAIL';"
        echo "Admin promotion complete."
    else
        echo "Failed to register admin user (HTTP $REG_CODE). Is the server running?"
        exit 1
    fi
fi
