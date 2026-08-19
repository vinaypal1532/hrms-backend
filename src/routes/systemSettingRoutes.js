import express from "express";

import {
  getAllSettings,
  getSettingsByCategory,
  updateSettings,
} from "../controllers/SystemSettingController.js";

import { authenticate } from "../middlewares/authMiddleware.js";
import { checkPermission } from "../middlewares/rbacMiddleware.js";

const router = express.Router();

router.get(
  "/",
  authenticate,
  checkPermission("settings", "read"),
  getAllSettings,
);

router.get(
  "/category",
  authenticate,
  checkPermission("settings", "read"),
  getSettingsByCategory,
);

router.put(
  "/",
  authenticate,
  checkPermission("settings", "update"),
  updateSettings,
);

export default router;
