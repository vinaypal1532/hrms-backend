import express from "express";
import {
    createRole,
    getAllRoles,
    getRoleById,
    updateRole,
    deleteRole,
    assignPermissions,
} from "../controllers/RoleController.js";
import { authenticate } from "../middlewares/authMiddleware.js";
import { checkPermission } from "../middlewares/rbacMiddleware.js";

const router = express.Router();

// All role routes require authentication + settings permissions
router.post("/", authenticate, checkPermission("settings", "create"), createRole);
router.get("/", authenticate, checkPermission("settings", "read"), getAllRoles);
router.get("/:id", authenticate, checkPermission("settings", "read"), getRoleById);
router.put("/:id", authenticate, checkPermission("settings", "update"), updateRole);
router.delete("/:id", authenticate, checkPermission("settings", "delete"), deleteRole);

// Permission assignment to a role
router.post("/:id/permissions", authenticate, checkPermission("settings", "update"), assignPermissions);

export default router;