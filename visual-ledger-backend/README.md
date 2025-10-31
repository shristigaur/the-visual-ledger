Visual Ledger Backend

This is a scaffold for the backend. It includes:

- Express server with JWT auth
- Mongoose models for User and Item
- Routes for users (signup/login/profile) and items (CRUD + photo upload)

Quick start:

1. Copy .env.example to .env and edit MONGO_URI and JWT_SECRET

2. Install deps

```bash
npm install
```

3. Start server

```bash
npm run dev
```

Notes:
- For photo uploads, files are stored in `uploads/images` with a server-generated filename (demo only). In production, integrate S3 or other object storage and return secure URLs.
- This scaffold is intentionally minimal; add validation, rate limiting, and other production-hardening as needed.
