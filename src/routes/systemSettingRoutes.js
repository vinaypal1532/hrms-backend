import express from "express";

import {
  getAllSettings,
  getSettingsByCategory,
  getSettingsGrouped,
  updateSettings,
  seedDefaultSettings,
} from "../controllers/SystemSettingController.js";

import { authenticate } from "../middlewares/authMiddleware.js";
import { checkPermission } from "../middlewares/rbacMiddleware.js";

const router = express.Router();

// Get all settings as flat list
router.get(
  "/",
  authenticate,
  checkPermission("settings", "read"),
  getAllSettings,
);

// Get settings grouped by category (for 4-tab frontend UI)
router.get(
  "/grouped",
  authenticate,
  checkPermission("settings", "read"),
  getSettingsGrouped,
);

// Get settings by category (legacy / single tab)
router.get(
  "/category",
  authenticate,
  checkPermission("settings", "read"),
  getSettingsByCategory,
);

// Update one or more settings (body: { "setting_key": value, ... })
router.put(
  "/",
  authenticate,
  checkPermission("settings", "update"),
  updateSettings,
);

// Seed / initialize all default settings (admin only, safe to re-run)
router.post(
  "/seed",
  authenticate,
  checkPermission("settings", "update"),
  seedDefaultSettings,
);

export default router;
