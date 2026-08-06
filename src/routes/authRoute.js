import express from "express";
import { register, login } from "../controllers/AuthController.js";

const router = express.Router();

// Public routes — no authentication required
router.post("/register", register);
router.post("/login", login);

export default router;
