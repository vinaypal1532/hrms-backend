import express from "express";
import { authenticate } from "../middlewares/authMiddleware.js";
import { checkPermission } from "../middlewares/rbacMiddleware.js";
import {
  createAttendance,
  getAllAttendance,
  getAttendanceById,
  updateAttendance,
  deleteAttendance,
  exportAttendance,
} from "../controllers/AttendanceController.js";

const router = express.Router();

router.get("/export", authenticate, checkPermission("attendance", "read"), exportAttendance);
router.post("/", authenticate, checkPermission("attendance", "create"), createAttendance);
router.get("/", authenticate, checkPermission("attendance", "read"), getAllAttendance);
router.get("/:id", authenticate, checkPermission("attendance", "read"), getAttendanceById);
router.put("/:id", authenticate, checkPermission("attendance", "update"), updateAttendance);
router.delete("/:id", authenticate, checkPermission("attendance", "delete"), deleteAttendance);

export default router;
