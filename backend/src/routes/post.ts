import { Router } from "express";
import { createCommentSchema, createPostScehma, feedQuerySchema } from "../types/post.js";
import Post from "../models/post.js";
import { requireAuth } from "../middleware.js";
import { isObjectIdOrHexString, Types } from "mongoose";

export const postRouter = Router()

postRouter.get('/:id/comments', async (req, res) => {
  const postId = req.params.id;
  if (!isObjectIdOrHexString(postId)) {
    return res.status(400).json({ message: "Invalid post ID" });
  }

  const { success, data } = feedQuerySchema.safeParse(req.query);
  if (!success) {
    return res.status(400).json({ message: "Page must be a positive integer and limit must be between 1 and 50" });
  }

  const { page, limit } = data;
  const skip = (page - 1) * limit; // returns how many items to skip before fetching for current page. since as user scrolls we dont want the list of same starting comments
  if (!Number.isSafeInteger(skip)) {
    return res.status(400).json({ message: "Page is too large" });
  }

  try {
    // Count all comments, but fetch only the requested page from MongoDB.
    const [post] = await Post.aggregate([
      { $match: { _id: new Types.ObjectId(String(postId)) } },
      {
        $project: {
          comments: { $slice: ["$comments", skip, limit] },
          total: { $size: "$comments" },
        },
      },
    ]);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    await Post.populate(post, { path: "comments.author", select: "username" }); // returns author {_id, username} . instead of {text,author}

    return res.json({
      comments: post.comments,
      page,
      limit,
      total: post.total,
      totalPages: Math.ceil(post.total / limit),
      hasNextPage: page < Math.ceil(post.total / limit),
    });
  } catch {
    return res.status(500).json({ message: "Failed to fetch comments" });
  }
});

postRouter.post('/:id/comments', requireAuth, async (req, res) => {
  const postId = req.params.id;
  const user = res.locals.user;

  if (!isObjectIdOrHexString(postId)) {
    return res.status(400).json({ message: "Invalid post ID" });
  }

  const { success, data } = createCommentSchema.safeParse(req.body);
  if (!success) {
    return res.status(400).json({ message: "Comment text is required" });
  }

  const comment = {
    _id: new Types.ObjectId(),
    author: user._id,
    text: data.text,
    createdAt: new Date(),
  };

  try {
    // Append the comment without overwriting other users' comments.
    const post = await Post.findByIdAndUpdate(
      postId,
      { $push: { comments: comment } },
      {
        returnDocument: "after", // Return the post after adding the comment.
        runValidators: true
      },
    );

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    return res.status(201).json({
      comment: { ...comment, author: { _id: user._id, username: user.username } },
      commentsCount: post.comments.length,
    });
  } catch {
    return res.status(500).json({ message: "Failed to add comment" });
  }
});

postRouter.put('/:id/like', requireAuth, async (req, res) => {
  const postId = req.params.id;
  const userId = res.locals.user.id;

  if (!isObjectIdOrHexString(postId)) { // check is sent id is matches post id type using mongoose helper functoin
    return res.status(400).json({ message: "Invalid post ID" });
  }

  try {
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    const alreadyLiked = post.likes.some(id => id.toString() === userId);

    // Remove an existing like, or add the user without duplicates.
    const update = alreadyLiked
      ? { $pull: { likes: userId } } // this line removes the like of this user
      : { $addToSet: { likes: userId } };

    const updatedPost = await Post.findByIdAndUpdate(postId, update, { returnDocument: "after" });
    if (!updatedPost) {
      return res.status(404).json({ message: "Post not found" });
    }

    const liked = updatedPost.likes.some(id => id.toString() === userId);
    await updatedPost.populate('likes', 'username');

    return res.json({
      postId: updatedPost.id,
      liked,
      likes: updatedPost.likes,
      likesCount: updatedPost.likes.length,
    });
  } catch {
    return res.status(500).json({ message: "Failed to update like" });
  }
});

postRouter.get('/', async (req, res) => {
  const { success, data } = feedQuerySchema.safeParse(req.query);
  if (!success) {
    return res.status(400).json({ message: "Page must be a positive integer and limit must be between 1 and 50" });
  }

  const { page, limit } = data;
  const skip = (page - 1) * limit;
  if (!Number.isSafeInteger(skip)) {
    return res.status(400).json({ message: "Page is too large" });
  }

  try {
    const [posts, total] = await Promise.all([
      Post.find()
        .select('author text imageUrl createdAt likes comments._id')
        .populate('author likes', 'username')
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Post.countDocuments(),
    ]);

    return res.json({
      posts: posts.map(({ likes, comments, ...post }) => ({
        ...post,
        likes,
        likesCount: likes.length,
        commentsCount: comments.length,
      })),
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page < Math.ceil(total / limit),
    });
  } catch {
    return res.status(500).json({ message: "Failed to fetch posts" });
  }
});


postRouter.post('/', requireAuth, async (req, res) => {

  const { success, data } = createPostScehma.safeParse(req.body);

  if (!success) {
    return res.status(400).json({
      message: "invalid arguments"
    });
  };

  try {
    const response = await Post.create({
      author: res.locals.user.id,
      text: data.text ?? null,
      imageUrl: data.imageUrl ?? null
    });

    res.status(201).json({
      message: "Post created susccessfully",
      post: response
    })
  } catch (e) {
    return res.status(500).json({
      message: "Failed to create post"
    });
  }
});



