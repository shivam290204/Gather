import mongoose from "mongoose";

const likeSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    username: { type: String, required: true },
  },
  { _id: false },
);

const commentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  username: { type: String, required: true },
  text: { type: String, required: true, trim: true, maxlength: 1000 },
  createdAt: { type: Date, default: Date.now },
});

const postSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  username: { type: String, required: true },
  text: { type: String, trim: true, maxlength: 2000, default: "" },
  imageUrl: { type: String, default: "" },
  likes: { type: [likeSchema], default: [] },
  comments: { type: [commentSchema], default: [] },
  createdAt: { type: Date, default: Date.now, index: true },
});

postSchema.pre("validate", function validatePostContent() {
  if (!this.text?.trim() && !this.imageUrl) {
    this.invalidate("text", "A post must contain text or an image.");
  }
});

export default mongoose.model("Post", postSchema);
