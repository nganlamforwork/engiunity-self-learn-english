# Admin Management API

Endpoints for administrative user management. Access is restricted to `ADMIN` and `SUPERADMIN` roles.

## List All Users
`GET /admin/users`

Retrieves a paginated/sorted list of all users.

### Query Parameters
- `sort`: String (optional, default: `name`). Options: `name`, `email`, `createdAt`.

### Response (200 OK)
Returns an [ApiResponse](file:///Users/lamlevungan/Documents/Coding/engiunity-self-learn-english/docs/api/common.md#apiresponsesuccess-template) containing a `List<UserDto>`.

---

## Create User
`POST /admin/users`

Allows administrators to create users directly and assign roles.

### Request Body
| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `name` | String | Yes | Full name |
| `email` | String | Yes | Email |
| `password` | String | Yes | Password |
| `role` | String | No | `USER` (default), `ADMIN`. (Note: Only `SUPERADMIN` can create `ADMIN` users). |

### Response (201 Created)
Returns [UserDto](file:///Users/lamlevungan/Documents/Coding/engiunity-self-learn-english/docs/api/common.md#userdto).

---

## Update User
`PUT /admin/users/{id}`

Allows administrators to update any user's profile and change their role.

### Request Body
The request body supports partial updates.

| Field | Type | Description |
| :--- | :--- | :--- |
| `name` | String | (Optional) Full name |
| `email` | String | (Optional) Email address |
| `role` | String | (Optional) `USER` or `ADMIN` |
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
  "name": "Admin Updated User",
  "role": "ADMIN",
  "profile": {
    "bio": "Updated bio",
    "phoneNumber": "0987654321"
  }
}
```

### Restrictions
- Only `SUPERADMIN` can promote a user to `ADMIN`.
- Regular `ADMIN` cannot modify/delete a `SUPERADMIN`.

### Response (200 OK)
Returns updated [UserDto](file:///Users/lamlevungan/Documents/Coding/engiunity-self-learn-english/docs/api/common.md#userdto).

---

## Delete User
`DELETE /admin/users/{id}`

Soft-deletes a user from the system.

### Restrictions
- Only `SUPERADMIN` can delete an `ADMIN`.
- Users cannot delete themselves via this endpoint (Self-deletion forbidden).

### Response (200 OK)
Success message.
