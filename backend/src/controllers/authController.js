import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function createToken(userId) {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured.");
  }
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

function publicUser(user) {
  return {
    id: user._id.toString(),
    username: user.username,
    email: user.email,
    createdAt: user.createdAt,
  };
}

export async function signup(req, res, next) {
  try {
    const username = typeof req.body.username === "string" ? req.body.username.trim().toLowerCase() : "";
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";

    if (username.length < 2 || username.length > 30 || !/^[a-z0-9._]+$/.test(username)) {
      return res.status(400).json({ message: "Username must be 2–30 characters using letters, numbers, dots, or underscores." });
    }
    if (!emailPattern.test(email) || email.length > 254) {
      return res.status(400).json({ message: "Enter a valid email address." });
    }
    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({ message: "Password must be 8–128 characters." });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ username, email, password: passwordHash });
    return res.status(201).json({ token: createToken(user._id.toString()), user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
}

export async function login(req, res, next) {
  try {
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";
    if (!emailPattern.test(email) || !password) {
      return res.status(400).json({ message: "Enter a valid email and password." });
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Email or password is incorrect." });
    }
    return res.json({ token: createToken(user._id.toString()), user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const username = typeof req.body.username === "string" ? req.body.username.trim().toLowerCase() : "";
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";

    if (username.length < 2 || username.length > 30 || !/^[a-z0-9._]+$/.test(username)) {
      return res.status(400).json({ message: "Username must be 2–30 characters using letters, numbers, dots, or underscores." });
    }
    if (!emailPattern.test(email) || email.length > 254) {
      return res.status(400).json({ message: "Enter a valid email address." });
    }

    const existingUsername = await User.exists({ username, _id: { $ne: req.user._id } });
    if (existingUsername) {
      return res.status(409).json({ message: "That username is already in use." });
    }

    const existingEmail = await User.exists({ email, _id: { $ne: req.user._id } });
    if (existingEmail) {
      return res.status(409).json({ message: "That email is already in use." });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: { username, email } },
      { returnDocument: "after", runValidators: true },
    );
    if (!updatedUser) {
      return res.status(404).json({ message: "Account no longer exists." });
    }
    return res.json({ user: publicUser(updatedUser) });
  } catch (error) {
    return next(error);
  }
}

export function me(req, res) {
  return res.json({ user: publicUser(req.user) });
}
