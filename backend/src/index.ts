import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import { authRouter } from "./routes/auth.js";
import { postRouter } from "./routes/post.js";
import { uploadRouter } from "./routes/upload.js";

const { MONGODB_URL, JWT_SECRET, PORT = "3000" } = process.env;
if (!MONGODB_URL || !JWT_SECRET) {
  throw new Error("Set MONGODB_URL and JWT_SECRET before starting the server");
}

const app = express();
app.use(cors());
app.use(express.json());
app.get("/health", (_req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({ status: connected ? "ok" : "unavailable" });
});
app.use("/auth", authRouter);
app.use("/posts", postRouter);
app.use("/uploads", uploadRouter);

await mongoose.connect(MONGODB_URL);
app.listen(Number(PORT), "0.0.0.0", () => console.log(`Server listening on port ${PORT}`));
