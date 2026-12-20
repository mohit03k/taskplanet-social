# TaskPlanet Social

A simple social feed built for the TaskPlanet assignment. Users can sign up, post text or photos, like posts, and leave comments.

Built with React, TypeScript, Express, MongoDB, and plain CSS. Photos are uploaded to Cloudinary. The database uses two collections, users and posts.

## Features

- Email and password signup/login with JWT authentication
- Text and photo posts with image previews
- Public feed with pagination
- Likes, comments, and author usernames
- Automatic count updates every 30 seconds while the app is visible
- Responsive layout and profile previews

## Run locally

Use Node.js 22.12 or newer. Copy the `.env.example` file in each folder to `.env`.

In `backend/.env`, set your MongoDB URL, JWT secret, and Cloudinary credentials. In `frontend/.env`, set `VITE_API_URL` to your backend URL. It defaults to `http://localhost:3000`.

Start the backend in one terminal.

```bash
cd backend
npm install
npm run dev
```

Start the frontend in another terminal.

```bash
cd frontend
npm install
npm run dev
```

Open the URL printed by Vite.

## Project structure

- `frontend/` contains the React app.
- `backend/` contains the API, authentication middleware, and MongoDB models.

Photo uploads support JPG, PNG, and WebP files up to 5 MB. Bookmarked posts are stored only in the current page session.
