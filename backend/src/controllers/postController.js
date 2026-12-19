import mongoose from "mongoose";
import { uploadImage as uploadToCloudinary } from "../config/cloudinary.js";
import Post from "../models/Post.js";

export async function createPost(req, res, next) {
  try {
    const text = typeof req.body.text === "string" ? req.body.text.trim() : "";
    if (text.length > 2000) {
      return res.status(400).json({ message: "Post text must be 2000 characters or fewer." });
    }
    if (!text && !req.file) {
      return res.status(400).json({ message: "Add text or an image to create a post." });
    }

    let imageUrl = "";
    if (req.file) {
      if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
        return res.status(503).json({ message: "Image uploads are not configured." });
      }
      const upload = await uploadToCloudinary(req.file.buffer);
      imageUrl = upload.secure_url;
    }

    const post = await Post.create({
      author: req.user._id,
      username: req.user.username,
      text,
      imageUrl,
    });
    return res.status(201).json({ post });
  } catch (error) {
    return next(error);
  }
}

export async function getPosts(req, res, next) {
  try {
    const page = req.query.page === undefined ? 1 : Number(req.query.page);
    const limit = req.query.limit === undefined ? 10 : Number(req.query.limit);
    if (!Number.isInteger(page) || !Number.isInteger(limit) || page < 1 || limit < 1 || limit > 50) {
      return res.status(400).json({ message: "Page must be positive and limit must be between 1 and 50." });
    }

    const [posts, total] = await Promise.all([
      Post.find().sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Post.countDocuments(),
    ]);
    const totalPages = Math.ceil(total / limit);
    return res.json({ posts, page, totalPages, hasMore: page < totalPages });
  } catch (error) {
    return next(error);
  }
}

export async function toggleLike(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid post ID." });
    }
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: "Post not found." });
    }

    const existing = post.likes.findIndex((like) => like.userId.equals(req.user._id));
    if (existing >= 0) {
      post.likes.splice(existing, 1);
    } else {
      post.likes.push({ userId: req.user._id, username: req.user.username });
    }
    await post.save();
    return res.json({ likes: post.likes });
  } catch (error) {
    return next(error);
  }
}

export async function addComment(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid post ID." });
    }
    const text = typeof req.body.text === "string" ? req.body.text.trim() : "";
    if (!text || text.length > 1000) {
      return res.status(400).json({ message: "Comment must be 1–1000 characters." });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: "Post not found." });
    }
    post.comments.push({ userId: req.user._id, username: req.user.username, text });
    await post.save();
    return res.status(201).json({ comments: post.comments });
  } catch (error) {
    return next(error);
  }
}
