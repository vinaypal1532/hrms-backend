import express from "express";
import { authenticate } from "../middlewares/authMiddleware.js";
import { checkPermission } from "../middlewares/rbacMiddleware.js";
import {
  createMeeting,
  getAllMeetings,
  getMeetingById,
  updateMeeting,
  deleteMeeting,
} from "../controllers/MeetingController.js";

const router = express.Router();

router.post("/", authenticate, checkPermission("meeting", "create"), createMeeting);
router.get("/", authenticate, checkPermission("meeting", "read"), getAllMeetings);
router.get("/:id", authenticate, checkPermission("meeting", "read"), getMeetingById);
router.put("/:id", authenticate, checkPermission("meeting", "update"), updateMeeting);
router.delete("/:id", authenticate, checkPermission("meeting", "delete"), deleteMeeting);

export default router;
