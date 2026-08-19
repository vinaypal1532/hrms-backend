import express from "express";
import { authenticate } from "../middlewares/authMiddleware.js";
import { checkPermission } from "../middlewares/rbacMiddleware.js";
import {
  createContract,
  getAllContracts,
  getContractById,
  updateContract,
  deleteContract,
} from "../controllers/ContractController.js";

const router = express.Router();

router.post("/", authenticate, checkPermission("client", "update"), createContract);
router.get("/", authenticate, checkPermission("client", "read"), getAllContracts);
router.get("/:id", authenticate, checkPermission("client", "read"), getContractById);
router.put("/:id", authenticate, checkPermission("client", "update"), updateContract);
router.delete("/:id", authenticate, checkPermission("client", "update"), deleteContract);

export default router;
