import express from "express";
import { authenticate } from "../middlewares/authMiddleware.js";
import { checkPermission } from "../middlewares/rbacMiddleware.js";
import {
  createTimesheet,
  getAllTimesheets,
  getTimesheetById,
  updateTimesheet,
  deleteTimesheet,
  submitTimesheet,
  approveTimesheet,
  rejectTimesheet,
} from "../controllers/TimesheetController.js";

const router = express.Router();

// CRUD
router.post("/", authenticate, checkPermission("timesheet", "create"), createTimesheet);
router.get("/", authenticate, checkPermission("timesheet", "read"), getAllTimesheets);
router.get("/:id", authenticate, checkPermission("timesheet", "read"), getTimesheetById);
router.put("/:id", authenticate, checkPermission("timesheet", "update"), updateTimesheet);
router.delete("/:id", authenticate, checkPermission("timesheet", "delete"), deleteTimesheet);

// Workflow actions
router.patch("/:id/submit", authenticate, checkPermission("timesheet", "update"), submitTimesheet);
router.patch("/:id/approve", authenticate, checkPermission("timesheet", "update"), approveTimesheet);
router.patch("/:id/reject", authenticate, checkPermission("timesheet", "update"), rejectTimesheet);

export default router;
