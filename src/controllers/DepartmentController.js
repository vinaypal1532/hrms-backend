import { Department } from "../models/associations.js";

export const createDepartment = async (req, res) => {
    try {
        const { name, status } = req.body;

        if (!name) {
            return res.status(400).json({ success: false, message: "Department name is required" });
        }

        const existing = await Department.findOne({ where: { name } });
        if (existing) {
            return res.status(409).json({ success: false, message: "Department already exists" });
        }

        const dept = await Department.create({ name, status: status !== undefined ? status : true });
        return res.status(201).json({ success: true, message: "Department created", data: dept });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to create department", error: error.message });
    }
};

export const getAllDepartments = async (req, res) => {
    try {
        const depts = await Department.findAll({ order: [["name", "ASC"]] });
        return res.status(200).json({ success: true, data: depts });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to retrieve departments", error: error.message });
    }
};

export const getDepartmentById = async (req, res) => {
    try {
        const dept = await Department.findByPk(req.params.id);
        if (!dept) {
            return res.status(404).json({ success: false, message: "Department not found" });
        }
        return res.status(200).json({ success: true, data: dept });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to retrieve department", error: error.message });
    }
};

export const updateDepartment = async (req, res) => {
    try {
        const { name, status } = req.body;
        const dept = await Department.findByPk(req.params.id);

        if (!dept) {
            return res.status(404).json({ success: false, message: "Department not found" });
        }

        if (name && name !== dept.name) {
            const existing = await Department.findOne({ where: { name } });
            if (existing) {
                return res.status(409).json({ success: false, message: "Department name already exists" });
            }
        }

        await dept.update({ 
            name: name || dept.name, 
            status: status !== undefined ? status : dept.status 
        });
        
        return res.status(200).json({ success: true, message: "Department updated", data: dept });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to update department", error: error.message });
    }
};

export const deleteDepartment = async (req, res) => {
    try {
        const dept = await Department.findByPk(req.params.id);
        if (!dept) {
            return res.status(404).json({ success: false, message: "Department not found" });
        }
        await dept.destroy();
        return res.status(200).json({ success: true, message: "Department deleted" });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to delete department", error: error.message });
    }
};
