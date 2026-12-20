import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import User from "./models/auth.js";

export const requireAuth: RequestHandler = async (req, res, next) => {
  const token = /^Bearer (\S+)$/i.exec(req.get("authorization") ?? "")?.[1];
  if (!token) {
    return res.status(401).json({ message: "Bearer token required" });
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET!, { algorithms: ["HS256"] });
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
  if (typeof payload === "string" || typeof payload.sub !== "string" || !/^[a-f\d]{24}$/i.test(payload.sub)) {
    return res.status(401).json({ message: "Invalid token" });
  }

  const user = await User.findById(payload.sub, "username email");
  if (!user) {
    return res.status(401).json({ message: "Account no longer exists" });
  }

  res.locals.user = user;
  next();
};
