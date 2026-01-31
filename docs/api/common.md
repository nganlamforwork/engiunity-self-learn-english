# Shared Components

This page documents the common data structures used across multiple endpoints.

## UserDto
Represents a user account in the system.

| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | Long | Unique identifier |
| `name` | String | User's full name |
| `email` | String | User's email address |
| `createdAt` | String | Timestamp (yyyy-MM-dd HH:mm:ss) |
| `role` | String | User role (`USER`, `ADMIN`, `SUPERADMIN`) |
| `deletedAt` | String | Soft-deletion timestamp (null if active) |
| `profile` | [ProfileDto](#profiledto) | Optional profile details |

## ProfileDto
Detailed information for a user's profile.

| Field | Type | Description |
| :--- | :--- | :--- |
| `bio` | String | Biography |
| `phoneNumber` | String | Contact number |
| `dateOfBirth` | String | Date (yyyy-MM-dd) |
| `addresses` | String | Physical addresses |
| `avatarUrl` | String | Profile picture URL |
| `preferences` | Map | Key-value pairs for local UI settings |

## ApiResponse (Success Template)
Standard response wrapper for all successful operations.

```json
{
  "message": "Human readable message",
  "data": { ... }
}
```

## ApiError (Error Template)
Standard response wrapper for failed operations.

```json
{
  "message": "General error message",
  "code": "SPECIFIC_ERROR_CODE",
  "errors": {
    "fieldName": "Specific validation error message"
  }
}
```

### Common Error Codes
- `INVALID_CREDENTIALS`: Login failed.
- `UNAUTHORIZED`: Token missing or invalid.
- `FORBIDDEN`: Insufficient permissions (hierarchy check failed).
- `USER_NOT_FOUND`: Resource does not exist.
- `EMAIL_ALREADY_EXISTS`: Registration failed.
- `VALIDATION_ERROR`: One or more fields failed validation.
