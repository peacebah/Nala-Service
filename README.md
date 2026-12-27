# NALA SERVICE
Connecting You to Trusted Services.

A MERN marketplace for discovering local service providers across The Gambia.

## Requirements
- Node.js 20+ (Node.js 22 LTS recommended)
- MongoDB Atlas account or local MongoDB
- npm

## Setup
1. Extract this ZIP.
2. Open a terminal in `backend`, run `npm install`.
3. Copy `backend/.env.example` to `backend/.env` and fill in MongoDB URI and JWT secret.
4. Run `npm run dev`.
5. Open another terminal in `frontend`, run `npm install`.
6. Copy `frontend/.env.example` to `frontend/.env`.
7. Run `npm run dev` and open the Vite URL.

Default frontend API URL: `http://localhost:5000/api`.

## Important admin setup
Registration deliberately does not allow public admin registration. Register your account normally, then promote exactly one trusted account directly in MongoDB:
- Set `role` to `admin`
- Set `roles` to `["admin"]`
Then log out and log in again to refresh the JWT/user data.

## Notes
This is a reconstructed project starter based on the NALA SERVICE requirements and the implementation details available from the previous work. It may not be byte-for-byte identical to the old computer's files. Test all workflows before deployment.
