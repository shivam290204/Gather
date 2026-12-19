import Post from "../models/Post.js";
import User from "../models/User.js";

export async function getProfile(req, res, next) {
  try {
    const username = typeof req.params.username === "string"
      ? req.params.username.replace(/^@/, "").trim().toLowerCase()
      : "";
    if (username.length < 2 || username.length > 30 || !/^[a-z0-9._]+$/.test(username)) {
      return res.status(400).json({ message: "Enter a valid username." });
    }

    const page = req.query.page === undefined ? 1 : Number(req.query.page);
    const limit = req.query.limit === undefined ? 12 : Number(req.query.limit);
    if (!Number.isInteger(page) || !Number.isInteger(limit) || page < 1 || limit < 1 || limit > 24) {
      return res.status(400).json({ message: "Page must be positive and limit must be between 1 and 24." });
    }

    const user = await User.findOne({ username }).select("username createdAt");
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const filter = { author: user._id };
    const [posts, postCount] = await Promise.all([
      Post.find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Post.countDocuments(filter),
    ]);
    const totalPages = Math.ceil(postCount / limit);

    return res.json({
      profile: {
        username: user.username,
        createdAt: user.createdAt,
        postCount,
      },
      posts,
      page,
      totalPages,
      hasMore: page < totalPages,
    });
  } catch (error) {
    return next(error);
  }
}
