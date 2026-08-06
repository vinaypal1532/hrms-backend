import express from "express";
import {
    createDepartment,
    getAllDepartments,
    getDepartmentById,
    updateDepartment,
    deleteDepartment
} from "../controllers/DepartmentController.js";
import { authenticate } from "../middlewares/authMiddleware.js";
import { checkPermission } from "../middlewares/rbacMiddleware.js";

const router = express.Router();

router.post("/", authenticate, checkPermission("department", "create"), createDepartment);
router.get("/", authenticate, checkPermission("department", "read"), getAllDepartments);
router.get("/:id", authenticate, checkPermission("department", "read"), getDepartmentById);
router.put("/:id", authenticate, checkPermission("department", "update"), updateDepartment);
router.delete("/:id", authenticate, checkPermission("department", "delete"), deleteDepartment);

export default router;
