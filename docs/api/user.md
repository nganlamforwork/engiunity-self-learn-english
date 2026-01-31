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
Returns an [ApiResponse](file:///Users/lamlevungan/Documents/Coding/engiunity-self-learn-english/docs/api/common.md#apiresponsesuccess-template) containing a [UserDto](file:///Users/lamlevungan/Documents/Coding/engiunity-self-learn-english/docs/api/common.md#userdto).

---

## Get User Detail
`GET /users/{id}`

Retrieves account details for a specific user.

### Response (200 OK)
Returns an [ApiResponse](file:///Users/lamlevungan/Documents/Coding/engiunity-self-learn-english/docs/api/common.md#apiresponsesuccess-template) containing a [UserDto](file:///Users/lamlevungan/Documents/Coding/engiunity-self-learn-english/docs/api/common.md#userdto).

---

## Get User Profile
`GET /users/{id}/profile`

Retrieves only the profile portion of the user data.

### Response (200 OK)
Returns an [ApiResponse](file:///Users/lamlevungan/Documents/Coding/engiunity-self-learn-english/docs/api/common.md#apiresponsesuccess-template) containing a [ProfileDto](file:///Users/lamlevungan/Documents/Coding/engiunity-self-learn-english/docs/api/common.md#profiledto).

---

## Update Profile
`PUT /users/{id}`

Updates the current user's profile and basic info. Users can only update their own account.

### Request Body
Exactly like `UpdateUserRequest` (fields are optional).
- `name`: String
- `email`: String
- `profile`: Object (Bio, PhoneNumber, dateOfBirth, etc.)

### Response (200 OK)
Returns updated [UserDto](file:///Users/lamlevungan/Documents/Coding/engiunity-self-learn-english/docs/api/common.md#userdto).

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
