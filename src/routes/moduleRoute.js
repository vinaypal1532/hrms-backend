import express from "express";
import {
    createModule,
    getAllModules,
    getModuleById,
    updateModule,
    deleteModule,
} from "../controllers/ModuleController.js";
import { authenticate } from "../middlewares/authMiddleware.js";
import { checkPermission } from "../middlewares/rbacMiddleware.js";

const router = express.Router();

// All module routes require authentication + settings permissions
router.post("/", authenticate, checkPermission("settings", "create"), createModule);
router.get("/", authenticate, checkPermission("settings", "read"), getAllModules);
router.get("/:id", authenticate, checkPermission("settings", "read"), getModuleById);
router.put("/:id", authenticate, checkPermission("settings", "update"), updateModule);
router.delete("/:id", authenticate, checkPermission("settings", "delete"), deleteModule);

export default router;
