import express from "express";
import { authenticate } from "../middlewares/authMiddleware.js";
import { checkPermission } from "../middlewares/rbacMiddleware.js";
import {
  createDeployment,
  getAllDeployments,
  getDeploymentById,
  getDeploymentsByEmployee,
  getDeploymentsByClient,
  updateDeployment,
  endDeployment,
  deleteDeployment,
} from "../controllers/DeploymentController.js";

const router = express.Router();

// CRUD
router.post("/", authenticate, checkPermission("deployment", "create"), createDeployment);
router.get("/", authenticate, checkPermission("deployment", "read"), getAllDeployments);
router.get("/:id", authenticate, checkPermission("deployment", "read"), getDeploymentById);
router.put("/:id", authenticate, checkPermission("deployment", "update"), updateDeployment);
router.delete("/:id", authenticate, checkPermission("deployment", "delete"), deleteDeployment);

// Utility routes
router.get("/employee/:employeeId", authenticate, checkPermission("deployment", "read"), getDeploymentsByEmployee);
router.get("/client/:clientId", authenticate, checkPermission("deployment", "read"), getDeploymentsByClient);
router.patch("/:id/end", authenticate, checkPermission("deployment", "update"), endDeployment);

export default router;
