import express from "express";
import {
    getAllUsers,
    getUserById,
    getProfile,
    updateProfile,
    updateUser,
    deleteUser,
    assignRoles,
    createUser
} from "../controllers/UserController.js";
import { authenticate } from "../middlewares/authMiddleware.js";
import { checkPermission } from "../middlewares/rbacMiddleware.js";

const router = express.Router();

// ─── Profile routes (authenticated user, no RBAC needed) ───
router.get("/profile", authenticate, getProfile);
router.put("/profile", authenticate, updateProfile);

// ─── Admin user management routes (RBAC protected) ───
router.get("/", authenticate, checkPermission("staff", "read"), getAllUsers);
router.post("/", authenticate, checkPermission("staff", "create"),createUser);
router.get("/:id", authenticate, checkPermission("staff", "read"), getUserById);
router.put("/:id", authenticate, checkPermission("staff", "update"), updateUser);
router.delete("/:id", authenticate, checkPermission("staff", "delete"), deleteUser);

// ─── Role assignment ───
router.post("/:id/assign-roles", authenticate, checkPermission("settings", "update"), assignRoles);

export default router;
