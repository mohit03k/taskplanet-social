# TaskPlanet Social

A React and TypeScript social frontend with a clean, responsive layout, built with plain CSS.

## Run locally

From the frontend directory, run `npm install`, then `npm run dev`. Vite prints the local preview URL.

Use `npm run build` to create the production build and `npm run lint` to check the code.

## Frontend preview

Signup, login, session restoration, post creation, the public feed, like toggling, and comment creation/loading now call the backend. New posts are saved in MongoDB and shown immediately after a successful response. The feed loads saved posts on page load and after refresh. Comments are saved in MongoDB and loaded when a conversation opens. Saved-post selections remain local.

The API defaults to `http://localhost:3000`. To change it, copy `.env.example` to `.env` and set `VITE_API_URL` to your backend URL, then restart Vite.

The account flow uses `POST /auth/signup`, `POST /auth/login`, and `GET /auth/me`. After signup, log in with the new account. The JWT is stored in `localStorage` and sent in the `Authorization` header. On refresh or reopening the app, `/auth/me` checks the saved session. Closing a tab keeps the token, while its existing one-day expiry still applies. Logging out clears the local token. Guests can browse the public feed and are prompted to log in before posting, liking, or commenting.

- Create text posts, photo posts, or both. Add photo opens a device file picker.
- Preview, replace, or remove selected photos. JPG, PNG, and WebP files up to 5 MB are accepted.
- Publishing a photo first calls `POST /uploads/image`, then saves its returned image URL through `POST /posts`. Cloudinary credentials must be configured in the backend.
- If saving a post fails after its photo uploads, retrying reuses the uploaded URL.
- Keep your draft if publishing fails, and prevent duplicate submissions while publishing.
- Like and unlike posts through `PUT /posts/:id/like`, and view the updated list of people who liked them. The button is disabled during the request, and errors leave the previous count unchanged.
- Add a comment through `POST /posts/:id/comments`. The saved comment and server count appear immediately. The form prevents duplicate submissions and keeps your text if the request fails.
- Opening a conversation fetches `GET /posts/:id/comments?page=1&limit=10`. Show more comments fetches the next page, with loading, retry, and empty states.
- Comments display author usernames and are sorted oldest first. Newly submitted comments remain visible and duplicate IDs are removed when pages overlap.
- Search by post text, author name, or handle.
- Filter the feed by all posts, most liked, or posts with photos.
- Save posts with the bookmark button and view them in a separate collection.
- Open your profile or another community member's profile.
- Load additional posts using the Show more posts button, which fetches the next server page.
- The public feed requests 10 posts per page, shows loading and retry states, and avoids duplicate posts when pages overlap.
- Search, photo filters, most-liked sorting, and profile previews apply to loaded posts.
- The feed displays stored liker usernames and comment counts. Opening a conversation loads its comment text and authors.

The layout uses horizontal navigation, a pill-shaped search field, and a centered single-column feed on desktop. Mobile uses a compact header and bottom navigation. Coral actions, warm neutral surfaces, and rounded controls carry through the feed, profile, and comments views.

The landscape illustration is a local SVG. The app uses a system font stack, so no external images, proprietary fonts, or third-party design packages are required.

## Code organization

- `src/App.tsx` manages views and local state.
- `src/components/` contains the composer, post card, comments, avatars, and icons.
- `src/types.ts` defines the frontend data types.
- `src/utils/time.ts` formats post and comment timestamps.
- `src/api/auth.ts` contains simple signup, login, and current-user functions. Each function makes its own fetch request and checks the response.
- `src/api/posts.ts` contains simple post creation, paginated feed, like toggle, and comment creation/loading functions, including validation and response checks.
- `src/api/uploads.ts` uploads image files using FormData and the Bearer token.
- `src/hooks/useAuth.ts` manages the current user and session restoration.
- `src/index.css` contains base styles and theme colors.
- `src/App.css` contains component styles and responsive layouts.

Image file uploads are connected through the backend upload route. Configure its Cloudinary credentials locally and on the backend host. Saved posts and profile bios remain local preview features.
