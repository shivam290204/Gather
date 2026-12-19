import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    minlength: 2,
    maxlength: 30,
    match: /^[a-z0-9._]+$/,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    maxlength: 254,
  },
  password: { type: String, required: true, select: false },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("User", userSchema);
