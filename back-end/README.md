# Engiunity Backend - Setup Guide

This backend powers the Engiunity application, featuring a hybrid architecture using **PostgreSQL** (User Data) and **MongoDB** (AI Configuration & Usage).

## Database Setup

### 1. PostgreSQL (Required)
Ensure you have a local PostgreSQL instance running or a cloud provider.
- **Port**: 5432 (default)
- **Database**: `enginuity`
- **User/Pass**: Configure in `application.yaml` or via env vars.

### 2. MongoDB (Required for AI Features)
You can run MongoDB locally or use the free cloud tier (MongoDB Atlas).

#### Option A: MongoDB Atlas (Recommended for Online/Production)
1. **Create Account**: Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) and sign up/login.
2. **Create Cluster**:
   - Click **+ Create**.
   - Select **M0 Sandbox** (Free Tier).
   - Choose a provider (AWS/Google/Azure) and region close to you.
   - Click **Create Deployment**.
3. **Setup Security**:
   - **Database User**: Create a user (e.g., `admin`) and password. **Remember/Copy this password!**
   - **IP Access List**: Click "Add Current IP Address" or "Allow Access from Anywhere" (0.0.0.0/0) for development ease.
4. **Get Connection String**:
   - Click **Connect** on your cluster card.
   - Select **Drivers** (Java).
   - Copy the connection string. It looks like:
     ```
     mongodb+srv://<username>:<password>@cluster0.abcde.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
     ```

#### Option B: Local MongoDB
- Install MongoDB Community Edition.
- Run locally on port `27017`.
- Default URI: `mongodb://localhost:27017/enginuity`

### 3. Visualization with MongoDB Compass (Recommended)
You can use **MongoDB Compass** (desktop app) to view your data, whether it's on Atlas or Local.

1. **Download Compass**: [MongoDB Compass Download](https://www.mongodb.com/try/download/compass).
2. **Open Compass**.
3. **Paste Connection String**:
   - Use the **same connection string** you generated above (from Atlas or Local).
   - Example: `mongodb+srv://admin:mypassword@cluster0.abcde.mongodb.net/`
4. **Click Connect**.
5. You will see the `enginuity` database (once the app creates it) and collections like `ai_config` and `ai_usage_history`.

---

## Configuration

The application uses the `MONGODB_URI` environment variable to connect.

### How to set it:

#### macOS / Linux (Terminal)
```bash
export MONGODB_URI="mongodb+srv://your_user:your_password@cluster0.abcde.mongodb.net/enginuity?retryWrites=true&w=majority"
```

#### IntelliJ IDEA
1. Go to **Run/Debug Configurations**.
2. Select your Spring Boot Application request.
3. In the **Environment variables** field, add:
   ```
   MONGODB_URI=mongodb+srv://... (your string)
   ```

#### .env File (if using dotenv)
Add this line to your `.env` file in the root:
```properties
MONGODB_URI=mongodb+srv://your_user:your_password@cluster0.abcde.mongodb.net/enginuity?retryWrites=true&w=majority
```

> **Note**: Replace `<password>` with your actual password. If your password has special characters (like `@`, `:`, `%`), you must URL-encode them.

---

## API Keys & Authentication

The application requires several API keys to function correctly. These should be set as environment variables.

### 1. Google OAuth 2.0 (Required for Google Login)
To enable "Sign in with Google", you need to set up a project in the Google Cloud Console.

1.  **Create Project**: Go to [Google Cloud Console](https://console.cloud.google.com/) and create a new project.
2.  **OAuth Consent Screen**:
    - Go to **APIs & Services > OAuth consent screen**.
    - Configure it as **Internal** (if using a Workspace account) or **External**.
    - Fill in the required app information.
3.  **Create Credentials**:
    - Go to **APIs & Services > Credentials**.
    - Click **+ Create Credentials > OAuth client ID**.
    - Select **Web application**.
    - **Authorized JavaScript origins**: `http://localhost:3000`
    - **Authorized redirect URIs**: `http://localhost:8080/login/oauth2/code/google`
4.  **Get Client ID & Secret**: Copy the **Client ID** and **Client Secret**.

### 2. OpenAI API Key (Required for AI Features)
1.  **Create Account**: Go to [OpenAI Platform](https://platform.openai.com/).
2.  **Create Key**: Go to **API Keys** and click **+ Create new secret key**.
3.  **Copy Key**: Store this key securely.

### 3. Email Configuration (Required for Forgot Password)
The application uses SMTP to send password reset emails.

#### Gmail Setup (Recommended for Dev/Personal)
1.  **Google Account**: Go to your [Google Account Security](https://myaccount.google.com/security).
2.  **2-Step Verification**: Ensure it is **ON**.
3.  **App Passwords**:
    - **Direct Link**: [https://myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
    - *Note: If you don't see this option, search for "App passwords" in the top search bar of your Google Account.*
    - Create a new app password (custom name: `Engiunity`).
    - **Copy the 16-character password**. This is your `MAIL_PASSWORD`.

#### Environment Variables
Add these to your `.env` or run configuration:
```bash
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-16-char-app-password
```

### 4. JWT Secret
Generate a strong random string (at least 64 characters) for signing JWT tokens.

---

## Configuration

The application uses environment variables for configuration. You can set them in a `.env` file in the `back-end` root.

### Example `.env` file:
```properties
# Database
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/enginuity

# Auth
JWT_SECRET=your_very_long_random_jwt_secret
GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_google_client_secret

# AI
OPENAI_API_KEY=sk-your_openai_api_key

# Frontend URL (for OAuth redirect)
FRONTEND_URL=http://localhost:3000

# Email (Gmail)
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password
```

---

## Running the App

```bash
# Ensure Java 21+ is used
export JAVA_HOME="/Library/Java/JavaVirtualMachines/jdk-21.jdk/Contents/Home"

# Run with Maven
mvn spring-boot:run
```

The application will start on `localhost:8080`.
