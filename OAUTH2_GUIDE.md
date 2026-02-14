# Google OAuth 2.0 Implementation Guide

This document details the architecture and implementation of Google OAuth 2.0 integration for Engiunity, covering both the Spring Boot Backend and Next.js Frontend.

---

## 1. Architecture Overview

Engiunity uses a **Stateless JWT-based OAuth Flow**:
1. **Frontend**: Opens the backend authorization URL in a new tab.
2. **Backend**: Redirects to Google for user consent.
3. **Google**: Redirects back to the backend with an authorization code.
4. **Backend**: Exchanges code for user info, finds/creates a user, generates a JWT, and redirects to the frontend.
5. **Frontend (Callback)**: Receives the JWT, fetches user info, saves state, and notifies the original tab via `postMessage`.
6. **Frontend (Main Tab)**: Receives the message and redirects the user to the dashboard.

---

## 2. Backend Implementation (Spring Boot)

### Dependencies (`pom.xml`)
- `spring-boot-starter-oauth2-client`: Core library for handling OAuth2 flows.

### Database Schema (Flyway)
- **`provider` column**: Added to the `users` table to distinguish between `LOCAL` and `GOOGLE` users.
- **`password` field**: Modified to be nullable because OAuth2 users do not have a local password.
- **`AuthProvider` Enum**: Defines the supported login sources.

### Security Configuration (`SecurityConfig.java`)
Configured to support both standard JWT filters and OAuth2 login:
```java
http.oauth2Login(oauth2 -> oauth2
    .successHandler(oAuth2LoginSuccessHandler)
);
```

### Custom Success Handler (`OAuth2LoginSuccessHandler.java`)
The core logic after a successful Google login:
1. Extracts `email`, `name`, and `picture` from the Google profile.
2. **User Synchronization**: 
   - If the user exists (matched by email), it updates their `provider` to `GOOGLE` and links the account.
   - If not, it creates a new `User` and `Profile`.
3. **Token Generation**: Generates a JWT access token and a refresh token (stored in a secure HttpOnly cookie).
4. **Redirection**: Redirects the user back to `${frontend.url}/oauth/callback?token=...`.

---

## 3. Frontend Implementation (Next.js)

### Multi-Tab Auth Strategy
To ensure a smooth UX, the login happens in a new window/tab:
- **Button Click**: Uses `window.open(url, '_blank')`.
- **Callback Page**: In the new tab, it handles the token, updates the `auth-store` (Zustand), and sends a message back:
  ```javascript
  window.opener.postMessage({ type: "OAUTH_SUCCESS", token: accessToken }, window.location.origin);
  ```
- **Login/Signup Forms**: Listen for this message and auto-redirect the main tab to `/learning/overview`.

### Auth Store (`auth-store.ts`)
- Manages the user state and token globally.
- Persists data to `localStorage` for session recovery.

---

## 4. Strict Provider Enforcement

To maintain security and clarity, we enforce strict rules:
- **Google Users**:
  - **Cannot** log in using the local email/password form (prevents credential confusion).
  - **Cannot** change their password locally (disables "Forgot Password" for social accounts).
- **Local Users**:
  - Can transition to Google by logging in with the same email.

---

## 5. Configuration (Environment Variables)

### Backend (`.env` or `application.yaml`)
- `GOOGLE_CLIENT_ID`: From Google Cloud Console.
- `GOOGLE_CLIENT_SECRET`: From Google Cloud Console.
- `FRONTEND_URL`: Usually `http://localhost:3000`.

### Frontend (`.env.local`)
- `NEXT_PUBLIC_BE_URL`: Usually `http://localhost:8080`.

---

## 6. How to Run Locally

1.  Create an OAuth Client ID in the [Google Cloud Console](https://console.cloud.google.com/).
2.  Set Authorized Redirect URIs to: `http://localhost:8080/login/oauth2/code/google`.
3.  Configure your environment variables.
4.  Restart both Backend and Frontend.
5.  Click "Sign in with Google" on the Login or Sign-up page.

---

## 7. Authentication Security

We have implemented a **Secure Token Storage** strategy to mitigate XSS risks:

- **Access Token**: Stored **ONLY in memory** (React state/Zustand), not in `localStorage` or `sessionStorage`. This prevents malicious scripts from easily dumping the token database.
- **Refresh Token**: Stored in a strict **HttpOnly, Secure Cookie** managed by the backend. JavaScript cannot access this cookie.
- **Session Restoration**: On page load, the frontend silently calls `/auth/refresh` using the HttpOnly cookie to retrieve a new access token, ensuring the user stays logged in without compromising security.

### How to Verify
1.  Log in to the application.
2.  Open DevTools -> Application -> Local Storage.
3.  Check `auth-storage`: You should see the `user` object but **NO** `accessToken`.
