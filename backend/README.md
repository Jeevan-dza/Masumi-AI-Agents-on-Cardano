# Masumi Backend

Express + MongoDB backend for the Masumi AI Dashboard.

Quick start

1. Copy `.env.example` to `.env` and fill values.
2. Install dependencies:

```bash
cd backend
npm install
```

3. Start server:

```bash
npm start
# or during development
npm run dev
```

Notes:

- CORS is configured to allow `FRONTEND_URL` from your `.env`.
- Socket.io is enabled on the same server for real-time chat. Clients must provide a valid access token when connecting.

API Examples (curl):

# Register

curl -X POST http://localhost:5000/api/auth/register -H "Content-Type: application/json" -d '{"email":"alice@example.com","username":"alice","password":"Secret123!"}'

# Login

curl -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" -d '{"email":"alice@example.com","password":"Secret123!"}'

# Use the returned access token for protected requests:

curl -H "Authorization: Bearer <ACCESS_TOKEN>" http://localhost:5000/api/users/me
