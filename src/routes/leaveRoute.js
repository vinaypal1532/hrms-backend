import express from "express";
import { authenticate } from "../middlewares/authMiddleware.js";
import { checkPermission } from "../middlewares/rbacMiddleware.js";
import {
  createLeave,
  getAllLeaves,
  getLeaveById,
  updateLeave,
  deleteLeave,
  approveLeave,
  rejectLeave,
} from "../controllers/LeaveController.js";

const router = express.Router();

// CRUD
router.post("/", authenticate, checkPermission("leave", "create"), createLeave);
router.get("/", authenticate, checkPermission("leave", "read"), getAllLeaves);
router.get("/:id", authenticate, checkPermission("leave", "read"), getLeaveById);
router.put("/:id", authenticate, checkPermission("leave", "update"), updateLeave);
router.delete("/:id", authenticate, checkPermission("leave", "delete"), deleteLeave);

// Approve / Reject actions
router.patch("/:id/approve", authenticate, checkPermission("leave", "update"), approveLeave);
router.patch("/:id/reject", authenticate, checkPermission("leave", "update"), rejectLeave);

export default router;
