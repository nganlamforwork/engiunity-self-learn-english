# Image Upload Setup (Cloudflare R2 & BunnyCDN)

Backend supports image uploads for **Writing Task 1 illustrations** (and other future use). Storage is pluggable: **Cloudflare R2** (current, free tier) and **BunnyCDN** (skeleton for later).

---

## Overview

- **Endpoints:**
  - `POST /api/v1/upload/image` — generic image upload (multipart `file`); object key is a random UUID.
  - `POST /admin/writing/tasks` (multipart) — create Task 1 with illustration file; object key is **`writing/illustrations/{taskId}_task1_1.{ext}`** for easy find/query/delete (e.g. `abc123_task1_1.jpg`).
- **Config:** `app.storage.provider` = `CLOUDFLARE_R2` or `BUNNY_CDN` in `application.yaml`; credentials via environment variables.
- **Response:** `{ "url": "https://..." }` — use this URL as `illustrationImageUrl` when creating/updating a Writing task.

---

## 1. Cloudflare R2 (recommended, free tier)

R2 is S3-compatible; the app uses the AWS SDK with the R2 endpoint. Free tier includes storage and no egress fees.

### 1.1 Get Account ID

1. Log in to [Cloudflare Dashboard](https://dash.cloudflare.com/).
2. Select any site or go to **Overview**. In the right sidebar, find **Account ID** (or open the R2 Overview URL: `https://dash.cloudflare.com/<ACCOUNT_ID>/r2/overview`).
3. Copy the **Account ID** (32 hex characters).

### 1.2 Create an R2 bucket

1. Go to **R2 Object Storage** → [R2 Overview](https://dash.cloudflare.com/?to=/:account/r2/overview).
2. Click **Create bucket**.
3. Name it (e.g. `engiunity-uploads`), choose location, then **Create bucket**.

### 1.3 Create R2 API token (Access Key ID + Secret)

1. In R2, open **Manage R2 API Tokens** (or **Overview** → **Manage API Tokens**).
2. Click **Create API token**.
3. Name (e.g. `engiunity-backend`).
4. Permissions: **Object Read & Write**.
5. **Apply to specific buckets only** → select the bucket you created.
6. Click **Create API Token**.
7. Copy **Access Key ID** and **Secret Access Key** immediately (Secret is shown only once). Store them in your env (e.g. `.env`) and **never** commit to git.

### 1.4 Enable public access (for image URLs)

To return public URLs that the frontend can display:

**Option A – R2 dev subdomain (quick, for dev/non-production)**

1. In R2, open your bucket → **Settings**.
2. Under **Public access**, click **Allow Access** and confirm.
3. Under **Public Development URL**, click **Enable**.
4. Copy the **Public Bucket URL** (e.g. `https://pub-xxxxxxxxxxxx.r2.dev`). This is your `publicBaseUrl`.

**Option B – Custom domain (production)**

1. In bucket **Settings** → **Custom Domains** → **Connect Domain**.
2. Enter a (sub)domain you control (e.g. `uploads.yourdomain.com`).
3. After the domain is **Active**, the public URL base is `https://uploads.yourdomain.com`. Use that as `publicBaseUrl`.

### 1.5 Environment variables

Set these (e.g. in `.env` or your deployment env):

```bash
# Required for Cloudflare R2
CLOUDFLARE_R2_ACCOUNT_ID=your_32_char_account_id
CLOUDFLARE_R2_ACCESS_KEY_ID=your_access_key_id
CLOUDFLARE_R2_SECRET_ACCESS_KEY=your_secret_access_key
CLOUDFLARE_R2_BUCKET_NAME=engiunity-uploads

# Required: public URL base (no trailing slash, or with trailing slash both work)
# Dev: use the R2 Public Bucket URL from step 1.4 Option A
# Prod: use your custom domain from step 1.4 Option B
CLOUDFLARE_R2_PUBLIC_BASE_URL=https://pub-xxxxxxxxxxxx.r2.dev
```

In `application.yaml` these are already wired as:

```yaml
app.storage.provider: CLOUDFLARE_R2
app.storage.cloudflare.account-id: ${CLOUDFLARE_R2_ACCOUNT_ID:}
# ... etc
app.storage.cloudflare.public-base-url: ${CLOUDFLARE_R2_PUBLIC_BASE_URL:}
```

**Checklist**

- [ ] Account ID, Access Key ID, Secret Access Key, Bucket name, Public base URL all set.
- [ ] Bucket has public access enabled (r2.dev or custom domain).
- [ ] Backend starts without storage-related errors; upload returns a URL that opens in the browser.

#### 1.6 Troubleshooting: 403 Access Denied on upload

If upload returns **403** (e.g. `R2 upload failed ... status=403` / `S3Exception: Access Denied`):

1. **API token permissions**  
   Token phải có quyền **Object Read & Write**. Vào [R2 → Manage R2 API Tokens](https://dash.cloudflare.com/?to=/:account/r2/api-tokens), mở token đang dùng (hoặc tạo mới):  
   - **Permissions** = **Object Read & Write** (không chỉ "Object Read").  
   - **Apply to** = chọn **Apply to specific buckets only** và chọn đúng bucket (tên bucket phải trùng với `CLOUDFLARE_R2_BUCKET_NAME`).

2. **Bucket name**  
   `CLOUDFLARE_R2_BUCKET_NAME` phải trùng chính xác tên bucket trên R2 (phân biệt hoa/thường).

3. **Account ID**  
   `CLOUDFLARE_R2_ACCOUNT_ID` là 32 ký tự hex trong URL R2 (ví dụ `https://dash.cloudflare.com/<ACCOUNT_ID>/r2/overview`). Sai Account ID có thể dẫn đến 403.

4. **Credentials**  
   Access Key ID và Secret Access Key phải là của token vừa tạo (copy lại, không dùng token cũ đã đổi quyền). Restart backend sau khi sửa env.

---

## 2. BunnyCDN (future / alternative)

Bunny Storage is used via their HTTP API. The app has a **BunnyCDN** implementation; you can switch to it later by changing `app.storage.provider` and setting Bunny env vars.

### 2.1 Create Storage Zone

1. Log in to [Bunny Dashboard](https://bunny.net/dashboard).
2. Go to **Storage** → **Add Storage Zone**.
3. Name (e.g. `engiunity-uploads`), choose **Region** (e.g. New York = `ny`).
4. Create the zone.

### 2.2 Get Storage Zone password (API key)

1. Open your **Storage Zone**.
2. Go to **FTP & API Access**.
3. Copy the **Password** (this is the **Storage Zone Password**). It is used as the `AccessKey` header for the Storage API — **not** your Bunny account API key.

### 2.3 Create Pull Zone (for public URLs)

Files in Storage are served publicly via a **Pull Zone**.

1. Go to **Pull Zones** → **Add Pull Zone**.
2. Name and choose **Storage Zone** = the one you created.
3. Optionally add a custom hostname (e.g. `cdn.yourdomain.com`).
4. After creation, note the **Pull Zone URL** (e.g. `https://your-pullzone.b-cdn.net` or your custom hostname). This is the **public base URL** for uploaded files.

### 2.4 Environment variables (when using BunnyCDN)

```bash
# Switch provider in application.yaml: app.storage.provider: BUNNY_CDN

BUNNY_STORAGE_ZONE_NAME=engiunity-uploads
BUNNY_STORAGE_ZONE_PASSWORD=your_storage_zone_password_from_ftp_tab
BUNNY_STORAGE_REGION=ny
BUNNY_PULL_ZONE_URL=https://your-pullzone.b-cdn.net
```

In `application.yaml`:

```yaml
app.storage.provider: BUNNY_CDN
app.storage.bunny.storage-zone-name: ${BUNNY_STORAGE_ZONE_NAME:}
app.storage.bunny.storage-zone-password: ${BUNNY_STORAGE_ZONE_PASSWORD:}
app.storage.bunny.region: ${BUNNY_STORAGE_REGION:ny}
app.storage.bunny.public-base-url: ${BUNNY_PULL_ZONE_URL:}
```

**Checklist**

- [ ] Storage Zone created; password copied from **FTP & API Access**.
- [ ] Pull Zone created and linked to that Storage Zone.
- [ ] `BUNNY_PULL_ZONE_URL` is the Pull Zone URL (or custom hostname) with no trailing slash.

---

## 3. Optional application.yaml overrides

You can override in `application.yaml` instead of env (do **not** commit secrets):

```yaml
app:
  storage:
    provider: CLOUDFLARE_R2
    max-image-size-bytes: 5242880   # 5MB
    allowed-image-types: image/jpeg,image/png,image/webp,image/gif
    cloudflare:
      account-id: ${CLOUDFLARE_R2_ACCOUNT_ID:}
      access-key-id: ${CLOUDFLARE_R2_ACCESS_KEY_ID:}
      secret-access-key: ${CLOUDFLARE_R2_SECRET_ACCESS_KEY:}
      bucket-name: ${CLOUDFLARE_R2_BUCKET_NAME:}
      public-base-url: ${CLOUDFLARE_R2_PUBLIC_BASE_URL:}
```

---

## 4. Switching provider

- **R2 → Bunny:** Set `app.storage.provider: BUNNY_CDN` and all `BUNNY_*` env vars; restart.
- **Bunny → R2:** Set `app.storage.provider: CLOUDFLARE_R2` and all `CLOUDFLARE_R2_*` env vars; restart.

Existing image URLs in the database will keep working as long as the files remain in the previous bucket/zone; new uploads will use the new provider.

---

## 5. API summary

| Item | Value |
|------|--------|
| Endpoint | `POST /api/v1/upload/image` |
| Auth | Required (JWT) |
| Body | `multipart/form-data`, field name: `file` |
| Allowed types | JPEG, PNG, WebP, GIF (configurable) |
| Max size | Default 5MB (configurable) |
| Response | `200` → `{ "url": "https://..." }` |
| Use of `url` | Set as `illustrationImageUrl` when creating/editing a Writing prompt (Task 1). |
