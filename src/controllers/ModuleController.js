import { Module } from "../models/associations.js";

/**
 * CREATE MODULE
 */
export const createModule = async (req, res) => {
    try {
        const { name, slug, status } = req.body;

        if (!name || !slug) {
            return res.status(400).json({
                success: false,
                message: "Module name and slug are required",
            });
        }

        // Check existing
        const existing = await Module.findOne({ where: { slug } });
        if (existing) {
            return res.status(409).json({
                success: false,
                message: "Module slug already exists",
            });
        }

        const mod = await Module.create({
            name,
            slug,
            status: status !== undefined ? status : true,
        });

        return res.status(201).json({
            success: true,
            message: "Module created successfully",
            data: mod,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Module creation failed",
            error: error.message,
        });
    }
};

/**
 * GET ALL MODULES
 */
export const getAllModules = async (req, res) => {
    try {
        const modules = await Module.findAll({
            order: [["id", "ASC"]],
        });

        return res.status(200).json({
            success: true,
            data: modules,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to retrieve modules",
            error: error.message,
        });
    }
};

/**
 * GET MODULE BY ID
 */
export const getModuleById = async (req, res) => {
    try {
        const { id } = req.params;
        const mod = await Module.findByPk(id);

        if (!mod) {
            return res.status(404).json({
                success: false,
                message: "Module not found",
            });
        }

        return res.status(200).json({
            success: true,
            data: mod,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to retrieve module",
            error: error.message,
        });
    }
};

/**
 * UPDATE MODULE
 */
export const updateModule = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, slug, status } = req.body;

        const mod = await Module.findByPk(id);
        if (!mod) {
            return res.status(404).json({
                success: false,
                message: "Module not found",
            });
        }

        // Check slug uniqueness if changing
        if (slug && slug !== mod.slug) {
            const existing = await Module.findOne({ where: { slug } });
            if (existing) {
                return res.status(409).json({
                    success: false,
                    message: "Module slug already exists",
                });
            }
        }

        await mod.update({
            name: name || mod.name,
            slug: slug || mod.slug,
            status: status !== undefined ? status : mod.status,
        });

        return res.status(200).json({
            success: true,
            message: "Module updated successfully",
            data: mod,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update module",
            error: error.message,
        });
    }
};

/**
 * DELETE MODULE
 */
export const deleteModule = async (req, res) => {
    try {
        const { id } = req.params;

        const mod = await Module.findByPk(id);
        if (!mod) {
            return res.status(404).json({
                success: false,
                message: "Module not found",
            });
        }

        await mod.destroy();

        return res.status(200).json({
            success: true,
            message: "Module deleted successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to delete module",
            error: error.message,
        });
    }
};
