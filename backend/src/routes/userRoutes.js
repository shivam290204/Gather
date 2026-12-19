import { Router } from "express";
import { getProfile } from "../controllers/userController.js";

const router = Router();

router.get("/:username", getProfile);

export default router;
