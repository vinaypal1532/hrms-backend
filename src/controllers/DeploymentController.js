import { Deployment, User, Client } from "../models/associations.js";

export const createDeployment = async (req, res) => {
    try {
        const deployment = await Deployment.create(req.body);
        return res.status(201).json({ success: true, message: "Deployment created", data: deployment });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to create deployment", error: error.message });
    }
};

export const getAllDeployments = async (req, res) => {
    try {
        const deployments = await Deployment.findAll({
            include: [
                { model: User, as: "employee", attributes: ["id", "name", "email"] },
                { model: Client, as: "client", attributes: ["id", "company_name"] }
            ],
            order: [["id", "DESC"]]
        });
        return res.status(200).json({ success: true, data: deployments });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to retrieve deployments", error: error.message });
    }
};

export const getDeploymentById = async (req, res) => {
    try {
        const deployment = await Deployment.findByPk(req.params.id, {
            include: [
                { model: User, as: "employee", attributes: ["id", "name", "email"] },
                { model: Client, as: "client", attributes: ["id", "company_name"] }
            ]
        });
        if (!deployment) {
            return res.status(404).json({ success: false, message: "Deployment not found" });
        }
        return res.status(200).json({ success: true, data: deployment });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to retrieve deployment", error: error.message });
    }
};

export const updateDeployment = async (req, res) => {
    try {
        const deployment = await Deployment.findByPk(req.params.id);
        if (!deployment) {
            return res.status(404).json({ success: false, message: "Deployment not found" });
        }

        await deployment.update(req.body);
        return res.status(200).json({ success: true, message: "Deployment updated", data: deployment });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to update deployment", error: error.message });
    }
};

export const deleteDeployment = async (req, res) => {
    try {
        const deployment = await Deployment.findByPk(req.params.id);
        if (!deployment) {
            return res.status(404).json({ success: false, message: "Deployment not found" });
        }
        await deployment.destroy();
        return res.status(200).json({ success: true, message: "Deployment deleted" });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to delete deployment", error: error.message });
    }
};
