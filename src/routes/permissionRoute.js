import express from "express";
import {
    createPermission,
    getAllPermissions,
    getPermissionsByModule,
    bulkGeneratePermissions,
    deletePermission,
} from "../controllers/PermissionController.js";
import { authenticate } from "../middlewares/authMiddleware.js";
import { checkPermission } from "../middlewares/rbacMiddleware.js";

const router = express.Router();

// All permission routes require authentication + settings permissions
router.post("/", authenticate, checkPermission("settings", "create"), createPermission);
router.get("/", authenticate, checkPermission("settings", "read"), getAllPermissions);
router.get("/module/:moduleId", authenticate, checkPermission("settings", "read"), getPermissionsByModule);
router.post("/bulk-generate", authenticate, checkPermission("settings", "create"), bulkGeneratePermissions);
router.delete("/:id", authenticate, checkPermission("settings", "delete"), deletePermission);

export default router;
