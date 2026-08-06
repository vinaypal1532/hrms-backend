import { Client } from "../models/associations.js";

export const createClient = async (req, res) => {
    try {
        const client = await Client.create(req.body);
        return res.status(201).json({ success: true, message: "Client created", data: client });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to create client", error: error.message });
    }
};

export const getAllClients = async (req, res) => {
    try {
        const clients = await Client.findAll({ order: [["id", "DESC"]] });
        return res.status(200).json({ success: true, data: clients });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to retrieve clients", error: error.message });
    }
};

export const getClientById = async (req, res) => {
    try {
        const client = await Client.findByPk(req.params.id);
        if (!client) {
            return res.status(404).json({ success: false, message: "Client not found" });
        }
        return res.status(200).json({ success: true, data: client });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to retrieve client", error: error.message });
    }
};

export const updateClient = async (req, res) => {
    try {
        const client = await Client.findByPk(req.params.id);
        if (!client) {
            return res.status(404).json({ success: false, message: "Client not found" });
        }

        await client.update(req.body);
        return res.status(200).json({ success: true, message: "Client updated", data: client });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to update client", error: error.message });
    }
};

export const deleteClient = async (req, res) => {
    try {
        const client = await Client.findByPk(req.params.id);
        if (!client) {
            return res.status(404).json({ success: false, message: "Client not found" });
        }
        await client.destroy();
        return res.status(200).json({ success: true, message: "Client deleted" });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to delete client", error: error.message });
    }
};
