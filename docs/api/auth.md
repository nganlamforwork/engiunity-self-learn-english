# Authentication API

Endpoints for managing user sessions and tokens.

## Login
`POST /auth/login`

Authenticates a user and returns an access token. A refresh token is also set in a secure `HttpOnly` cookie.

### Request Body
| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `email` | String | Yes | User's email |
| `password` | String | Yes | User's password (min 6 chars) |

### Response (200 OK)
```json
{
  "accessToken": "eyJhbGciOiJIUzI1..."
}
```

### Errors
- `401 Unauthorized`: Invalid email or password.

---

## Token Refresh
`POST /auth/refresh`

Issues a new access token using the refresh token stored in the `refreshToken` cookie.

### Request
Requires the `refreshToken` cookie to be present.

### Response (200 OK)
```json
{
  "accessToken": "eyJhbGciOiJIUzI1..."
}
```

### Errors
- `401 Unauthorized`: Refresh token missing, invalid, or expired.

---

## Get Current User (Me)
`GET /auth/me`

Retrieves the profile and account details of the currently authenticated user.

### Request
Header: `Authorization: Bearer <token>`

### Response (200 OK)
Returns a [UserDto](file:///Users/lamlevungan/Documents/Coding/engiunity-self-learn-english/docs/api/common.md#userdto).

```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "role": "USER",
  "profile": { ... }
}
```

### Errors
- `401 Unauthorized`: Token missing or invalid.
