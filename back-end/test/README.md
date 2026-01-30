# Backend API Testing

These tests use `curl` to verify the backend endpoints.

## Test Accounts

### Admin Account
- **Email:** `admin@example.com`
- **Password:** `admin123`
- **Role:** `ADMIN`

### Regular User Account
- **Email:** `curltest@example.com`
- **Password:** `test123`
- **Role:** `USER`

## Running Tests

### User Management Tests
Run the following script to test registration, profile updates, password changes, and deletion (including soft-delete):
```bash
./test/curl-test-user.sh
```

### Authentication Tests
Run the following script to test login, logout, and token refresh:
```bash
./test/curl-test-auth.sh
```
