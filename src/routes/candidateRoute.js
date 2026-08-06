import express from "express";
import {
    createCandidate,
    getAllCandidates,
    getCandidateById,
    updateCandidate,
    deleteCandidate
} from "../controllers/CandidateController.js";
import { authenticate } from "../middlewares/authMiddleware.js";
import { checkPermission } from "../middlewares/rbacMiddleware.js";

const router = express.Router();

router.post("/", authenticate, checkPermission("hiring", "create"), createCandidate);
router.get("/", authenticate, checkPermission("hiring", "read"), getAllCandidates);
router.get("/:id", authenticate, checkPermission("hiring", "read"), getCandidateById);
router.put("/:id", authenticate, checkPermission("hiring", "update"), updateCandidate);
router.delete("/:id", authenticate, checkPermission("hiring", "delete"), deleteCandidate);

export default router;
