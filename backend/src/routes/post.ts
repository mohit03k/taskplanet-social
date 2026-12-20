import { Router } from "express";
import { createPostScehma } from "../types/post.js";

export const postRouter = Router()


postRouter.post('/posts', async (req, res) => {

  const { success, data } = createPostScehma.safeParse(req.body);

  if (!success) {
    return res.status(400).json({
      message: "invalid arguments"
    });
  };

})



