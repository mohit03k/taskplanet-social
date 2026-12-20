import { requireAuth } from "../middleware.js";
import bcrypt from "bcrypt";
import { Router } from "express";
import jwt from "jsonwebtoken";
import User from "../models/auth.js";
import { loginSchema, signupSchema } from "../types/auth.js";

export const authRouter = Router();

authRouter.post("/signup", async (req, res) => {
  const { data, success } = signupSchema.safeParse(req.body);
  if (!success) {
    return res.status(400).json({ message: "Invalid username, email or password" });
  }

  const hashedpassword = await bcrypt.hash(data.password, 10);
  try {
    await User.create({ username: data.username, email: data.email, hashedpassword });
  } catch (error) {
    // The unique email index also handles simultaneous signups.
    if (error instanceof Error && "code" in error && error.code === 11000) {
      return res.status(409).json({ message: "User already exists" });
    }
    throw error;
  }

  res.json({ message: "Account created successfully. Please login" });
});

authRouter.post("/login", async (req, res) => {
  const { data, success } = loginSchema.safeParse(req.body);
  if (!success) {
    return res.status(400).json({ message: "Invalid email or password" });
  }

  const user = await User.findOne({ email: data.email });
  if (!user || !(await bcrypt.compare(data.password, user.hashedpassword))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET!, {
    expiresIn: "1d",
  });
  const { id, username, email } = user;
  res.set("Cache-Control", "no-store").json({ token, user: { id, username, email } });
});

authRouter.get("/me", requireAuth, (_req, res) => {
  const { id, username, email } = res.locals.user;
  res.set("Cache-Control", "no-store").json({ user: { id, username, email } });
});
