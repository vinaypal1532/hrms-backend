import express from "express";
import {
    createClient,
    getAllClients,
    getClientById,
    updateClient,
    deleteClient
} from "../controllers/ClientController.js";
import { authenticate } from "../middlewares/authMiddleware.js";
import { checkPermission } from "../middlewares/rbacMiddleware.js";

const router = express.Router();

router.post("/", authenticate, checkPermission("client", "create"), createClient);
router.get("/", authenticate, checkPermission("client", "read"), getAllClients);
router.get("/:id", authenticate, checkPermission("client", "read"), getClientById);
router.put("/:id", authenticate, checkPermission("client", "update"), updateClient);
router.delete("/:id", authenticate, checkPermission("client", "delete"), deleteClient);

export default router;
