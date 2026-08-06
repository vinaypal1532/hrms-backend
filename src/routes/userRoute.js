import express from "express";
import {
    getAllUsers,
    getUserById,
    getProfile,
    updateProfile,
    updateUser,
    deleteUser,
    assignRoles,
} from "../controllers/UserController.js";
import { authenticate } from "../middlewares/authMiddleware.js";
import { checkPermission } from "../middlewares/rbacMiddleware.js";

const router = express.Router();

// ─── Profile routes (authenticated user, no RBAC needed) ───
router.get("/profile", authenticate, getProfile);
router.put("/profile", authenticate, updateProfile);

// ─── Admin user management routes (RBAC protected) ───
router.get("/", authenticate, checkPermission("employees", "read"), getAllUsers);
router.get("/:id", authenticate, checkPermission("employees", "read"), getUserById);
router.put("/:id", authenticate, checkPermission("employees", "update"), updateUser);
router.delete("/:id", authenticate, checkPermission("employees", "delete"), deleteUser);

// ─── Role assignment ───
router.post("/:id/assign-roles", authenticate, checkPermission("settings", "update"), assignRoles);

export default router;
