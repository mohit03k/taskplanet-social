# TaskPlanet Social

A React and TypeScript social frontend with a clean, responsive layout, built with plain CSS.

## Run locally

From the frontend directory, run `npm install`, then `npm run dev`. Vite prints the local preview URL.

Use `npm run build` to create the production build and `npm run lint` to check the code.

## Frontend preview

Signup, login, session restoration, post creation, and the public feed now call the backend. New posts are saved in MongoDB and shown immediately after a successful response. The feed loads saved posts on page load and after refresh. Like/comment actions and saved-post selections are still local.

The API defaults to `http://localhost:3000`. To change it, copy `.env.example` to `.env` and set `VITE_API_URL` to your backend URL, then restart Vite.

The account flow uses `POST /auth/signup`, `POST /auth/login`, and `GET /auth/me`. After signup, log in with the new account. The JWT is stored in `sessionStorage` and sent in the `Authorization` header. On refresh, `/auth/me` checks the saved session. Logging out clears the local token. Guests can browse the demo feed and are prompted to log in before posting, liking, or commenting.

- Create text posts, posts with a public image URL, or both.
- Preview and remove image URLs. File uploads need an image hosting integration and are not connected yet.
- Keep your draft if publishing fails, and prevent duplicate submissions while publishing.
- Like and unlike posts, and view the people who liked them.
- Open a conversation, read comments, and add your own.
- Search by post text, author name, or handle.
- Filter the feed by all posts, most liked, or posts with photos.
- Save posts with the bookmark button and view them in a separate collection.
- Open your profile or another community member's profile.
- Load additional posts using the Show more posts button, which fetches the next server page.
- The public feed requests 10 posts per page, shows loading and retry states, and avoids duplicate posts when pages overlap.
- Search, photo filters, most-liked sorting, and profile previews apply to loaded posts.
- The feed displays stored liker usernames and comment counts. Existing comment text will be loaded when its endpoint is connected.

The layout uses horizontal navigation, a pill-shaped search field, and a centered single-column feed on desktop. Mobile uses a compact header and bottom navigation. Coral actions, warm neutral surfaces, and rounded controls carry through the feed, profile, and comments views.

The landscape illustration is a local SVG. The app uses a system font stack, so no external images, proprietary fonts, or third-party design packages are required.

## Code organization

- `src/App.tsx` manages views and local state.
- `src/components/` contains the composer, post card, comments, avatars, and icons.
- `src/types.ts` defines the frontend data types.
- `src/utils/time.ts` formats post and comment timestamps.
- `src/api/auth.ts` contains simple signup, login, and current-user functions. Each function makes its own fetch request and checks the response.
- `src/api/posts.ts` contains simple post creation and paginated feed functions, including validation and response checks.
- `src/hooks/useAuth.ts` manages the current user and session restoration.
- `src/index.css` contains base styles and theme colors.
- `src/App.css` contains component styles and responsive layouts.

Like/comment actions, comment loading, and image file uploads will be connected next. Saved posts and profile bios remain local preview features.
