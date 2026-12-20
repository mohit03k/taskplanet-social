# TaskPlanet Social

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

People creating accounts, sharing everyday text or images, reading a public social feed, and responding through likes and comments. The current delivery is an assignment demo evaluated against the supplied TaskPlanet social feature brief.

## Product Purpose

Build a simple social feature inspired by the TaskPlanet Social Page. The core journey is signup, login, create a post, browse other users' posts, and like or comment. Success means the required flows work, the layout is responsive, and the code is clear and reusable.

## Operating Context

The repository has separate React frontend and Node.js/Express backend folders and uses MongoDB. The assignment requires a public GitHub repository, frontend hosting on Vercel or Netlify, backend hosting on Render, and MongoDB Atlas. These are delivery requirements, not claims of completed deployment.

The user requested a frontend preview before API integration. It uses sample data and React state. Local changes reset on refresh. Authentication and persistent image uploads have not been connected to the frontend.

## Capabilities and Constraints

- Email and password signup and login, plus a current-user endpoint.
- Posts accept text, an image, or both. Empty posts are rejected.
- Public, paginated feed with usernames, content, like counts, and comment counts.
- Authenticated like toggling and comment creation.
- Return usernames associated with likes and comments.
- Use only two MongoDB collections, users and posts. Comments are embedded in posts.
- Frontend uses React, TypeScript, and basic CSS. TailwindCSS is prohibited by the assignment.
- Keep implementations simple and readable.
- Saved posts, profile bios, and profile previews are frontend demo features beyond the required assignment scope.
- Current work refines the feed/posts frontend. Backend edits are explicitly excluded.

## Brand Commitments

TaskPlanet is the reference app and the current demo name. The supplied screenshots establish the social feed, composer, author identity, engagement controls, profile context, and comments as reference patterns. The user approved adapting the appearance while retaining recognizable social functionality. Rewards, points, chat, and follows are outside the required feature scope.

## Evidence on Hand

- The assignment brief and four user-provided app screenshots in the conversation.
- Frontend sample users and posts in `frontend/src/data/posts.ts`.
- Local demonstration artwork in `frontend/public/images/slow-morning.svg`.
- Frontend behavior and limitations documented in `frontend/README.md`.
- Existing Express routes and Mongoose schemas in `backend/src/`.

Sample people, posts, and engagement counts are demonstration content. No production usage, testimonials, or performance claims have been supplied.

## Product Principles

- Prioritize creating, reading, and responding to posts.
- Make interactions understandable and immediately reflect changes in the interface.
- Keep the demo state and persistence limitations clear.
- Support both mobile and desktop use.
- Preserve readable, reusable code and the assignment's technical constraints.

## Open Decisions

The image hosting provider, production URLs, and deployment status remain unconfirmed. API integration is deferred until the frontend layout is ready.
