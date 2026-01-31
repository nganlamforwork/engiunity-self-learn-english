# Enginuity API Documentation

Welcome to the Enginuity API documentation. This guide is designed to help frontend developers integrate with the backend services.

## Base URL
- **Development**: `http://localhost:8080`
- **Staging**: `https://staging-api.engiunity.com` (Example)

## Standards

### Authentication
The API uses **JWT (JSON Web Tokens)** for authentication.
1. Use `POST /auth/login` to get an `accessToken`.
2. Include the token in the `Authorization` header for protected endpoints:
   `Authorization: Bearer <your_token>`

### Response Format
All successful responses follow the `ApiResponse` structure:
```json
{
  "message": "Success message",
  "data": { ... }
}
```

### Error Format
All error responses follow the `ApiError` structure:
```json
{
  "message": "Error description",
  "code": "ERROR_CODE",
  "errors": { "field": "Reason" }
}
```

## API Modules
- [Authentication](./auth.md)
- [User Services](./user.md)
- [Admin Management](./admin.md)
- [Shared Components](./common.md)
