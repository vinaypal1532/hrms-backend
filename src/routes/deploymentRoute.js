import express from "express";
import {
    createDeployment,
    getAllDeployments,
    getDeploymentById,
    updateDeployment,
    deleteDeployment
} from "../controllers/DeploymentController.js";
import { authenticate } from "../middlewares/authMiddleware.js";
import { checkPermission } from "../middlewares/rbacMiddleware.js";

const router = express.Router();

// Using 'client' module for deployments since it's under the Client section
router.post("/", authenticate, checkPermission("client", "create"), createDeployment);
router.get("/", authenticate, checkPermission("client", "read"), getAllDeployments);
router.get("/:id", authenticate, checkPermission("client", "read"), getDeploymentById);
router.put("/:id", authenticate, checkPermission("client", "update"), updateDeployment);
router.delete("/:id", authenticate, checkPermission("client", "delete"), deleteDeployment);

export default router;
