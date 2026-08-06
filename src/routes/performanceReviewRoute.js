import express from "express";
import {
    createPerformanceReview,
    getAllPerformanceReviews,
    getPerformanceReviewById,
    updatePerformanceReview,
    deletePerformanceReview
} from "../controllers/PerformanceReviewController.js";
import { authenticate } from "../middlewares/authMiddleware.js";
import { checkPermission } from "../middlewares/rbacMiddleware.js";

const router = express.Router();

router.post("/", authenticate, checkPermission("performance", "create"), createPerformanceReview);
router.get("/", authenticate, checkPermission("performance", "read"), getAllPerformanceReviews);
router.get("/:id", authenticate, checkPermission("performance", "read"), getPerformanceReviewById);
router.put("/:id", authenticate, checkPermission("performance", "update"), updatePerformanceReview);
router.delete("/:id", authenticate, checkPermission("performance", "delete"), deletePerformanceReview);

export default router;
