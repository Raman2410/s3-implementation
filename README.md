# S3 Implementation — MERN Backend

A Node.js/Express backend demonstrating secure file uploads to AWS S3 using **presigned URLs**, with JWT-based authentication. Built as part of a MERN stack app.

## How it works

Instead of routing file uploads through the server (which is slow and memory-heavy), this backend hands the client a temporary, permission-scoped URL. The browser/client uploads the file **directly to S3**, and the server only tracks metadata (the S3 key) in MongoDB.

```
Client                      Backend                       AWS S3
  |--1. Request upload URL--->|                              |
  |<--2. Signed PUT URL-------|                              |
  |--3. PUT file directly-------------------------------------->|
  |--4. Confirm upload-------->|                              |
  |                            |--5. Save key, sign GET URL-->|
  |<--6. Viewable avatar URL---|                              |
```

## Tech Stack

- **Express 5** — HTTP server
- **MongoDB / Mongoose** — user data
- **AWS SDK v3** (`@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`) — S3 presigned URLs
- **JWT** (`jsonwebtoken`) + **httpOnly cookies** — authentication
- **bcryptjs** — password hashing
- **uuid** — unique S3 object keys

## Project Structure

```
backend/
├── config/
│   ├── db.js              # MongoDB connection
│   └── s3.js               # S3 client setup
├── controllers/
│   ├── auth.controller.js  # register, login, getCurrentUser
│   ├── upload.controller.js # generateUploadUrl, confirmUpload
│   └── s3_test.controller.js # sanity-check S3 connectivity
├── middlewares/
│   ├── isAuthenticated.js  # verifies JWT from cookie/header
│   └── error.middleware.js # centralized error handler
├── models/
│   └── User.js              # name, email, password (hashed), avatar (S3 key)
├── routes/
│   ├── auth.route.js
│   ├── upload.route.js
│   └── test.route.js
├── services/
│   ├── auth.service.js
│   └── s3.service.js        # generateUploadUrl, generateDownloadUrl, deleteFile
├── utils/
│   ├── ApiError.js
│   ├── ApiResponse.js
│   └── asyncHandler.js
├── app.js
└── server.js
```

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Environment variables
Create a `.env` file in the project root:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d

AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_REGION=your_bucket_region
AWS_BUCKET_NAME=your_bucket_name
```

> ⚠️ `.env` is gitignored — never commit real credentials.

### 3. AWS S3 prerequisites
- Bucket should have **Block Public Access ON** (files stay private; access is via signed URLs).
- The IAM user tied to your AWS keys needs `s3:PutObject`, `s3:GetObject`, and `s3:DeleteObject` on the bucket.
- If uploading from a browser (not Postman), configure **CORS** on the bucket to allow `PUT`/`GET` from your frontend origin.

### 4. Run the server
```bash
npm run dev    # nodemon
npm start      # production
```

## API Reference

### Auth

| Method | Endpoint | Auth required | Body |
|---|---|---|---|
| POST | `/api/auth/register` | No | `{ name, email, password }` |
| POST | `/api/auth/login` | No | `{ email, password }` |
| GET | `/api/auth/me` | Yes | — |

Login sets an `httpOnly` `accessToken` cookie (7-day expiry) used for authenticated requests.

### Upload

| Method | Endpoint | Auth required | Body |
|---|---|---|---|
| POST | `/api/upload/generate-upload-url` | Yes | `{ filename, contentType }` |
| POST | `/api/upload/confirm` | Yes | `{ key }` |

**`generate-upload-url`** returns a presigned `uploadUrl` (valid 5 min) and a unique `key`. The client `PUT`s the raw file to `uploadUrl` directly.

**`confirm`** is called after the S3 upload succeeds — it saves the `key` to the user's `avatar` field, deletes the previous avatar from S3, and returns a signed, viewable `avatarUrl` (valid 1 hour).

Allowed upload content types: `image/jpeg`, `image/png`, `image/webp`, `image/gif`.

### Test

| Method | Endpoint | Auth required |
|---|---|---|
| GET | `/api/test/s3-test` | No |

Lists objects in the configured S3 bucket — useful for confirming AWS credentials and connectivity are working.

## Upload Flow Example (Postman)

1. `POST /api/auth/register` → create a user
2. `POST /api/auth/login` → cookie saved automatically
3. `POST /api/upload/generate-upload-url` with `{ "filename": "photo.jpg", "contentType": "image/jpeg" }`
4. `PUT` the returned `uploadUrl` with header `Content-Type: image/jpeg` and the file as binary body
5. `POST /api/upload/confirm` with `{ "key": "<key from step 3>" }`
6. `GET /api/auth/me` → `avatar` now returns a working signed URL

## Notes

- S3 keys are namespaced as `users/{userId}/{uuid}.{ext}` — original filenames are never trusted directly, avoiding collisions and path-traversal issues.
- The bucket stays private; all read access goes through short-lived signed URLs generated on demand.
- `confirmUpload` verifies the submitted `key` belongs to the requesting user before saving it, preventing one user from pointing their avatar at another user's file.
