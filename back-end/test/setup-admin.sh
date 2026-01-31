#!/bin/bash

# Configuration
BASE_URL="http://localhost:8080"
SUPER_EMAIL="superadmin@example.com"
SUPER_PASS="super123"
ADMIN_EMAIL="admin@example.com"
ADMIN_PASS="admin123"
DB_PASS="21042003"

setup_user() {
    local email=$1
    local pass=$2
    local name=$3
    local role=$4

    echo ""
    echo "--- Setting up $role ($email) ---"

    # Try to login to check if exists
    LOGIN_CODE=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE_URL/auth/login" \
      -H "Content-Type: application/json" \
      -d "{\"email\":\"$email\",\"password\":\"$pass\"}")

    if [ "$LOGIN_CODE" == "200" ]; then
        echo "✅ $role already exists and login works."
    else
        echo "🔄 $role not found or login failed. Registering..."
        REG_CODE=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE_URL/users" \
          -H "Content-Type: application/json" \
          -d "{\"name\":\"$name\",\"email\":\"$email\",\"password\":\"$pass\"}")
        
        if [ "$REG_CODE" == "201" ]; then
            echo "✅ Registration successful. Promoting to $role in database..."
            mysql -u root -p$DB_PASS -e "UPDATE enginuity.users SET role = '$role' WHERE email = '$email';"
            echo "🚀 $role promotion complete."
        else
            echo "❌ Failed to register $role user (HTTP $REG_CODE). Is the server running?"
            return 1
        fi
    fi
}

# Ensure the server is up
if ! curl -s "$BASE_URL" > /dev/null; then
    echo "❌ Error: Cannot connect to $BASE_URL. Is the backend running?"
    exit 1
fi

setup_user "$SUPER_EMAIL" "$SUPER_PASS" "Super Admin" "SUPERADMIN"
setup_user "$ADMIN_EMAIL" "$ADMIN_PASS" "Admin User" "ADMIN"

echo ""
echo "All roles setup complete."
