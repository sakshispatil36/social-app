# Mini Social Post App (MERN)

React (Vite) + Node/Express + MongoDB. Signup/login, text/image posts, public paginated feed, likes and comments.
Only two collections are used: `users` and `posts` (likes and comments are embedded in the post document).

## Run locally
Requirements: Node 18+ and a MongoDB (local install or a free MongoDB Atlas cluster).

```bash
# 1. Backend
cd backend
npm install
# edit .env -> set MONGO_URI (Atlas string or local) and JWT_SECRET
npm run dev          # http://localhost:5000

# 2. Frontend (new terminal)
cd frontend
npm install
npm run dev          # http://localhost:5173
```

## Environment variables
backend/.env: `PORT`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (frontend URL for CORS)
frontend/.env: `VITE_API_URL` (e.g. https://your-api.onrender.com/api)

## API
| Method | Route | Auth | Purpose |
|---|---|---|---|
| POST | /api/auth/signup | no | create account |
| POST | /api/auth/login | no | log in, returns JWT |
| GET | /api/posts?page=1&limit=5 | no | paginated public feed |
| POST | /api/posts | yes | create post (text and/or image) |
| POST | /api/posts/:id/like | yes | toggle like |
| POST | /api/posts/:id/comments | yes | add comment |

## Deploy
1. **MongoDB Atlas**: create a free cluster, add a database user, allow network access `0.0.0.0/0`, copy the connection string.
2. **Render** (backend): New Web Service -> connect repo, Root Directory `backend`, Build `npm install`, Start `npm start`.
   Env vars: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your Vercel URL).
3. **Vercel/Netlify** (frontend): Root Directory `frontend`, framework Vite, Build `npm run build`, output `dist`.
   Env var: `VITE_API_URL=https://<your-render-app>.onrender.com/api`.
