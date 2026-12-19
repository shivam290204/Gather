# Gather — Mini Social Post App

A mobile-first social feed built with React, Vite, Material UI, Express, MongoDB, and Cloudinary. Members can create accounts with a unique username, publish text and image posts, like posts, comment, search for people by username, view and edit profiles, and switch between light and dark themes. Feed pagination and embedded reactions keep the app small and straightforward.

## Project layout

```text
backend/   Express API, Mongoose models, JWT auth, and Cloudinary upload
frontend/  React + Vite client
```

MongoDB contains only the `User` and `Post` collections. Likes and comments are embedded in each post. Post images are streamed from memory to Cloudinary; the backend does not persist uploaded files to disk.

## Prerequisites

- Node.js 20.19 or later and npm
- MongoDB Atlas cluster and database user
- Cloudinary account (needed for image uploads)

## Run locally

Open two terminals from the project root.

### 1. Configure and run the backend

```powershell
cd backend
npm install
Copy-Item .env.example .env
# Edit .env and set MONGO_URI, JWT_SECRET, CLIENT_URL, and Cloudinary credentials.
npm run dev
```

For a normal process instead of the development watcher, use `npm start`.

### 2. Configure and run the frontend

```powershell
cd frontend
npm install
Copy-Item .env.example .env
# Edit VITE_API_URL if the API is not at http://localhost:5000/api.
npm run dev
```

Vite prints the local frontend URL (normally `http://localhost:5173`). The backend must be running and connected to MongoDB.

## Environment variables

### Backend (`backend/.env`)

| Variable | Description |
| --- | --- |
| `PORT` | API port; defaults to `5000` |
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Long, random secret used to sign access tokens |
| `CLIENT_URL` | Allowed frontend origin(s); comma-separated values are supported |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |

### Frontend (`frontend/.env`)

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | API base URL, e.g. `http://localhost:5000/api` |

Never commit `.env` files or production credentials.

## API

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/signup` | No | Validate credentials, create account, return token and public user |
| `POST` | `/api/auth/login` | No | Authenticate and return token and public user |
| `GET` | `/api/auth/me` | Bearer token | Return the current public user |
| `PUT` | `/api/auth/profile` | Bearer token | Update the current user's username and email |
| `POST` | `/api/posts` | Bearer token | Create a post (`multipart/form-data`: `text`, optional `image`) |
| `GET` | `/api/posts?page=1&limit=10` | No | Return newest-first paginated feed |
| `PUT` | `/api/posts/:id/like` | Bearer token | Toggle current user's like |
| `POST` | `/api/posts/:id/comment` | Bearer token | Add a comment (`{ "text": "..." }`) |
| `GET` | `/api/users/:username?page=1&limit=12` | No | Find a public profile by its unique username and return its posts |

Signup requires a unique 2–30 character username (letters, numbers, dots, or underscores), valid email, and 8–128 character password. Usernames are stored lowercase and can be used to search profiles. Posts require text or an image. Post text is limited to 2000 characters; comments to 1000 characters. Image uploads are limited to one image up to 5 MB.

## Deployment

### MongoDB Atlas

1. Create a cluster and database user.
2. Add the deployed API host (or a suitable restricted IP range) to the Atlas network access list.
3. Use the Atlas connection URI as the Render `MONGO_URI`.

### Backend on Render

1. Create a Web Service for this repository and set its root directory to `backend`.
2. Set build command to `npm install` and start command to `npm start` (`node server.js`).
3. Add `MONGO_URI`, a strong `JWT_SECRET`, the frontend origin as `CLIENT_URL`, and Cloudinary credentials in Render's environment settings. Render supplies `PORT`.

### Frontend on Vercel or Netlify

1. Create a project using `frontend` as the root directory.
2. Set `VITE_API_URL` to the deployed API base URL, such as `https://your-api.onrender.com/api`.
3. Build with `npm run build`; publish the `dist` directory.
4. `frontend/vercel.json` includes the SPA rewrite for Vercel. For Netlify, use a redirect rule equivalent to `/* /index.html 200`.
5. Set backend `CLIENT_URL` to the deployed frontend origin and redeploy the API.
