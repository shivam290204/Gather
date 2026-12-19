import { Router } from "express";
import { addComment, createPost, getPosts, toggleLike } from "../controllers/postController.js";
import { requireAuth } from "../middleware/auth.js";
import { uploadImage } from "../middleware/upload.js";

const router = Router();

router.get("/", getPosts);
router.post("/", requireAuth, uploadImage.single("image"), createPost);
router.put("/:id/like", requireAuth, toggleLike);
router.post("/:id/comment", requireAuth, addComment);

export default router;
