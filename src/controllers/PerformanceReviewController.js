import { PerformanceReview, User } from "../models/associations.js";

export const createPerformanceReview = async (req, res) => {
    try {
        const review = await PerformanceReview.create(req.body);
        return res.status(201).json({ success: true, message: "Performance review created", data: review });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to create performance review", error: error.message });
    }
};

export const getAllPerformanceReviews = async (req, res) => {
    try {
        const reviews = await PerformanceReview.findAll({
            include: [
                { model: User, as: "employee", attributes: ["id", "name", "email"] }
            ],
            order: [["id", "DESC"]]
        });
        return res.status(200).json({ success: true, data: reviews });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to retrieve performance reviews", error: error.message });
    }
};

export const getPerformanceReviewById = async (req, res) => {
    try {
        const review = await PerformanceReview.findByPk(req.params.id, {
            include: [
                { model: User, as: "employee", attributes: ["id", "name", "email"] }
            ]
        });
        if (!review) {
            return res.status(404).json({ success: false, message: "Performance review not found" });
        }
        return res.status(200).json({ success: true, data: review });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to retrieve performance review", error: error.message });
    }
};

export const updatePerformanceReview = async (req, res) => {
    try {
        const review = await PerformanceReview.findByPk(req.params.id);
        if (!review) {
            return res.status(404).json({ success: false, message: "Performance review not found" });
        }

        await review.update(req.body);
        return res.status(200).json({ success: true, message: "Performance review updated", data: review });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to update performance review", error: error.message });
    }
};

export const deletePerformanceReview = async (req, res) => {
    try {
        const review = await PerformanceReview.findByPk(req.params.id);
        if (!review) {
            return res.status(404).json({ success: false, message: "Performance review not found" });
        }
        await review.destroy();
        return res.status(200).json({ success: true, message: "Performance review deleted" });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to delete performance review", error: error.message });
    }
};
