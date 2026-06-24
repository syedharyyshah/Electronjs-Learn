import { Router } from "express";
import { register, login, profile, logout, refreshToken } from "../controllers/auth.controller";
import { protect } from "../middleware/auth.middleware";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.get("/profile", protect, profile);
router.post("/logout", protect, logout);
router.post("/refresh-token", refreshToken);

export default router;
