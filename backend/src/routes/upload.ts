import { Router } from "express";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { requireAuth } from "../middleware.js";

export const uploadRouter = Router();

const readImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 0 },
  fileFilter: (_req, file, callback) => {
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    callback(null, allowed.includes(file.mimetype));
  },
}).single("image");

uploadRouter.post("/image", requireAuth, (req, res) => {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    return res.status(503).json({ message: "Image uploads are not configured yet" });
  }

  readImage(req, res, async (error: unknown) => {
    if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({ message: "Choose an image smaller than 5 MB" });
    }
    if (error) {
      return res.status(400).json({ message: "Send one image file using the image field" });
    }
    if (!req.file || req.file.size === 0) {
      return res.status(400).json({ message: "Choose a JPG, PNG, or WebP image" });
    }

    try {
      cloudinary.config({
        cloud_name: CLOUDINARY_CLOUD_NAME,
        api_key: CLOUDINARY_API_KEY,
        api_secret: CLOUDINARY_API_SECRET,
        secure: true,
      });

      // Upload the in-memory file without writing temporary files to disk.
      const imageData = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;
      const result = await cloudinary.uploader.upload(imageData, {
        resource_type: "image",
        allowed_formats: ["jpg", "png", "webp"],
        folder: "taskplanet/posts",
        timeout: 60_000,
      });

      return res.status(201).json({
        imageUrl: result.secure_url,
        publicId: result.public_id,
      });
    } catch {
      return res.status(502).json({ message: "Could not upload the image. Please try again" });
    }
  });
});
