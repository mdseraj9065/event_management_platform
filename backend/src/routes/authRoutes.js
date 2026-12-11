import { Router } from "express";
import { login, register, me } from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";
import { uploadLogo } from "../config/cloud-config.js";

const router = Router();
router.post("/register", uploadLogo.single("logo"), register);
router.post("/login", login);
router.get("/me", protect, me);
export default router;
