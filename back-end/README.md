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
DB_NAME=enginuity
DB_USER=root
DB_PASSWORD=your_secure_password_here
DB_EXTERNAL_PORT=3307
DB_HOST=engiunity-mysql
MONGODB_URI=mongodb://mongo:27017/enginuity

# Auth & Security
JWT_SECRET=your_very_long_random_jwt_secret
AI_ENCRYPTION_SECRET=12345678901234567890123456789012  # Must be 32 chars
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Frontend URL
FRONTEND_URL=http://localhost:3000

# Email (Gmail)
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password

# Storage (Cloudflare R2)
CLOUDFLARE_R2_ACCOUNT_ID=your_account_id
CLOUDFLARE_R2_ACCESS_KEY_ID=your_access_key_id
CLOUDFLARE_R2_SECRET_ACCESS_KEY=your_secret_access_key
CLOUDFLARE_R2_BUCKET_NAME=your_bucket_name
CLOUDFLARE_R2_PUBLIC_BASE_URL=https://pub-xxxx.r2.dev
```

---

## Running the App

### Option A: Standard Maven Run (Manual)
```bash
# Ensure Java 23+ is used
mvn spring-boot:run
```
The application will start on `localhost:8080`.

### Option B: Docker Compose (Recommended)
This is the fastest way to get the entire backend stack (App + MySQL + MongoDB) running without installing dependencies locally.

#### 1. Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running.

#### 2. Environment Setup
Create a `.env` file in the `back-end` root (copy from `.env.example`) and fill in your secrets:
- `JWT_SECRET`
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`
- `MAIL_USERNAME` / `MAIL_PASSWORD`
- OpenAI / AI Model Keys

#### 3. Start Services
```bash
# Build and start all containers in the background
docker compose up -d
```

#### 4. Common Docker Commands
- **View Logs**: `docker compose logs -f app`
- **Rebuild after code changes**: `docker compose up -d --build`
- **Stop services**: `docker compose down`
- **Reset Everything (Warning: Deletes Database Data)**: `docker compose down -v`

#### 5. Accessing Services
- **Backend API**: [http://localhost:8080](http://localhost:8080)
- **Swagger UI**: [http://localhost:8080/swagger-ui.html](http://localhost:8080/swagger-ui.html)
- **MySQL (External Port)**: `localhost:3307` (User: `root`, Pass: `21042003`)
#### 7. Manual vs Docker: Port & Host Comparison

| Context | Manual (Maven) | Docker Compose |
| :--- | :--- | :--- |
| **App Port** | `8080` | `8080` |
| **MySQL Port** | `3306` | **`3307`** (Host machine) / `3306` (Internal) |
| **DB Hostname** | `localhost` | **`engiunity-mysql`** (Service Name) |
| **Mongo Hostname** | `localhost` | **`mongo`** (Service Name) |

> **Crucial Rule**: 
> - If you access MySQL from **TablePlus/Navigator**, use `localhost:3307`.
> - If the **Spring Boot App (in Docker)** connects to MySQL, it uses `engiunity-mysql:3306`.
