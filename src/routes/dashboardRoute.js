import express from "express";
import { authenticate } from "../middlewares/authMiddleware.js";
import { getDashboardStats } from "../controllers/DashboardController.js";

const router = express.Router();

router.get("/stats", authenticate, getDashboardStats);

export default router;
