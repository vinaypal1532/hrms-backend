import { Candidate } from "../models/associations.js";

export const createCandidate = async (req, res) => {
    try {
        const existing = await Candidate.findOne({ where: { email: req.body.email } });
        if (existing) {
            return res.status(409).json({ success: false, message: "Candidate with this email already exists" });
        }

        const candidate = await Candidate.create(req.body);
        return res.status(201).json({ success: true, message: "Candidate created", data: candidate });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to create candidate", error: error.message });
    }
};

export const getAllCandidates = async (req, res) => {
    try {
        const candidates = await Candidate.findAll({ order: [["id", "DESC"]] });
        return res.status(200).json({ success: true, data: candidates });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to retrieve candidates", error: error.message });
    }
};

export const getCandidateById = async (req, res) => {
    try {
        const candidate = await Candidate.findByPk(req.params.id);
        if (!candidate) {
            return res.status(404).json({ success: false, message: "Candidate not found" });
        }
        return res.status(200).json({ success: true, data: candidate });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to retrieve candidate", error: error.message });
    }
};

export const updateCandidate = async (req, res) => {
    try {
        const candidate = await Candidate.findByPk(req.params.id);
        if (!candidate) {
            return res.status(404).json({ success: false, message: "Candidate not found" });
        }

        if (req.body.email && req.body.email !== candidate.email) {
            const existing = await Candidate.findOne({ where: { email: req.body.email } });
            if (existing) {
                return res.status(409).json({ success: false, message: "Candidate with this email already exists" });
            }
        }

        await candidate.update(req.body);
        return res.status(200).json({ success: true, message: "Candidate updated", data: candidate });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to update candidate", error: error.message });
    }
};

export const deleteCandidate = async (req, res) => {
    try {
        const candidate = await Candidate.findByPk(req.params.id);
        if (!candidate) {
            return res.status(404).json({ success: false, message: "Candidate not found" });
        }
        await candidate.destroy();
        return res.status(200).json({ success: true, message: "Candidate deleted" });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to delete candidate", error: error.message });
    }
};
