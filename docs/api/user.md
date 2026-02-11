# User Service API

Endpoints for user registration and self-management.

## Register User
`POST /users`

Creates a new user account. Role is automatically set to `USER`.

### Request Body
| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `name` | String | Yes | Full name |
| `email` | String | Yes | Valid email (must be lowercase) |
| `password` | String | Yes | Password (6-25 chars) |

### Response (201 Created)
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "USER",
    "profile": null,
    "createdAt": "2024-01-01T10:00:00Z"
  }
}
```

---

## Get User Detail
`GET /users/{id}`

Retrieves account details for a specific user.

### Response (200 OK)
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "USER",
    "profile": {
        "bio": "Software Engineer",
        "phoneNumber": "1234567890",
        "avatarUrl": "https://example.com/avatar.jpg"
    },
    "createdAt": "2024-01-01T10:00:00Z"
  }
}
```

---

## Get User Profile
`GET /users/{id}/profile`

Retrieves only the profile portion of the user data.

### Response (200 OK)
```json
{
  "success": true,
  "data": {
    "bio": "Software Engineer",
    "phoneNumber": "1234567890",
    "dateOfBirth": "1990-01-01",
    "addresses": "123 Main St",
    "avatarUrl": "https://example.com/avatar.jpg",
    "preferences": {
        "darkMode": true
    }
  }
}
```

---

## Update Profile
`PUT /users/{id}`

Updates the current user's profile and basic info. Users can only update their own account.

### Request Body
The request body supports partial updates. You can send only the fields you wish to change.

| Field | Type | Description |
| :--- | :--- | :--- |
| `name` | String | (Optional) Full name |
| `email` | String | (Optional) Email address |
| `profile` | Object | (Optional) Nested profile object |

#### Profile Object Fields
These fields should be nested inside the `profile` object.

| Field | Type | Description |
| :--- | :--- | :--- |
| `bio` | String | Biography (max 500 chars) |
| `phoneNumber` | String | Contact phone number |
| `dateOfBirth` | String | Date string (yyyy-MM-dd) |
| `addresses` | String | User address string |
| `avatarUrl` | String | URL to profile picture |
| `preferences` | Map | Key-value pairs for settings |

#### Example Request
```json
{
  "name": "Jane Doe",
  "profile": {
    "bio": "Software Engineer",
    "phoneNumber": "123-456-7890",
    "avatarUrl": "https://example.com/avatar.jpg"
  }
}
```

### Response (200 OK)
```json
{
  "id": 1,
  "name": "Jane Doe",
  "email": "jane@example.com",
  "role": "USER",
  "profile": {
    "bio": "Software Engineer",
    "phoneNumber": "123-456-7890",
    "avatarUrl": "https://example.com/avatar.jpg"
  },
  "createdAt": "2024-01-01T10:00:00Z",
  "updatedAt": "2024-01-02T11:00:00Z"
}
```

---

## Change Password
`POST /users/{id}/change-password`

Safely updates the user's password.

### Request Body
| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `oldPassword` | String | Yes | Current password |
| `newPassword` | String | Yes | New password (6-25 chars) |

### Response (200 OK)
Success message.
