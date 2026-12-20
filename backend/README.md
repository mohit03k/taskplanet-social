# TaskPlanet backend

## Run locally

Install dependencies with `npm install`. Copy `.env.example` to `.env` and fill in your MongoDB URL and JWT secret. Run `npm run dev` for automatic restarts. To run the compiled app, use `npm run build`, then `npm start`.

## Deploy on Render

Create a Web Service in Render, connect the GitHub repository, and use these settings.

| Setting | Value |
| --- | --- |
| Root directory | `backend` |
| Runtime | Node |
| Build command | `npm ci --include=dev && npm run build` |
| Start command | `npm start` |
| Health check path | `/health` |
| Instance type | Free |
| `NODE_VERSION` | `22.23.0` |
| `NODE_ENV` | `production` |

Add `MONGODB_URL`, `JWT_SECRET`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in the Render environment settings. Use the Atlas connection string with the `taskplanet` database name. Allow the service's outbound IP ranges in Atlas Network Access. Render supplies `PORT` automatically.

After deployment, open `https://your-service.onrender.com/health` and check for `{"status":"ok"}`. Set the frontend's `VITE_API_URL` to `https://your-service.onrender.com` before its production build.

See the [Render Express guide](https://render.com/docs/deploy-node-express-app).

## Image uploads

Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in the backend environment. Set the same variables on the backend host when deploying. These credentials are used only by the backend.

`POST /uploads/image` accepts a Bearer token and a multipart form with one file in the `image` field. Supported types are JPG, PNG, and WebP, up to 5 MB. The route reads a bounded file into memory and uploads it to Cloudinary. It does not write local files or create a MongoDB collection. Until credentials are configured, the route returns 503 and other endpoints remain available.

A successful upload returns 201 with the following fields.

```json
{
  "imageUrl": "https://res.cloudinary.com/your-cloud/image/upload/example.jpg",
  "publicId": "taskplanet/posts/example"
}
```

Send `imageUrl` with optional text to the existing `POST /posts` endpoint to create the post. Uploading an image by itself does not create a post. The frontend composer uses this route when publishing a selected photo.

For a browser request, append the file to `FormData` under `image`, add the Bearer header, and let the browser set the multipart Content-Type and boundary.

```typescript
const formData = new FormData()
formData.append('image', file)

const response = await fetch('http://localhost:3000/uploads/image', {
  method: 'POST',
  headers: { Authorization: `Bearer ${token}` },
  body: formData,
})
```

The route returns JSON errors for missing authentication, missing/unsupported files, files over the size limit, missing service configuration, and Cloudinary upload failures.

Implementation references are [Multer's documentation](https://expressjs.com/en/resources/middleware/multer/) and [Cloudinary's Node upload documentation](https://cloudinary.com/documentation/node_image_and_video_upload).
