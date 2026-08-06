import { Permission, Module } from "../models/associations.js";

/**
 * CREATE PERMISSION
 */
export const createPermission = async (req, res) => {
    try {
        const { moduleId, action } = req.body;

        if (!moduleId || !action) {
            return res.status(400).json({
                success: false,
                message: "moduleId and action are required",
            });
        }

        // Validate action
        const validActions = ["create", "read", "update", "delete"];
        if (!validActions.includes(action)) {
            return res.status(400).json({
                success: false,
                message: `Invalid action. Must be one of: ${validActions.join(", ")}`,
            });
        }

        // Check module exists
        const mod = await Module.findByPk(moduleId);
        if (!mod) {
            return res.status(404).json({
                success: false,
                message: "Module not found",
            });
        }

        // Check duplicate
        const existing = await Permission.findOne({
            where: { moduleId, action },
        });
        if (existing) {
            return res.status(409).json({
                success: false,
                message: `Permission '${action}' already exists for this module`,
            });
        }

        const permission = await Permission.create({ moduleId, action });

        return res.status(201).json({
            success: true,
            message: "Permission created successfully",
            data: permission,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Permission creation failed",
            error: error.message,
        });
    }
};

/**
 * GET ALL PERMISSIONS (grouped by module)
 */
export const getAllPermissions = async (req, res) => {
    try {
        const permissions = await Permission.findAll({
            include: [
                {
                    model: Module,
                    as: "module",
                    attributes: ["id", "name", "slug"],
                }
            ],
            order: [["moduleId", "ASC"], ["action", "ASC"]],
        });

        return res.status(200).json({
            success: true,
            data: permissions,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to retrieve permissions",
            error: error.message,
        });
    }
};

/**
 * GET PERMISSIONS BY MODULE ID
 */
export const getPermissionsByModule = async (req, res) => {
    try {
        const { moduleId } = req.params;

        const mod = await Module.findByPk(moduleId, {
            include: [
                {
                    model: Permission,
                    as: "permissions",
                }
            ],
        });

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
            message: "Failed to retrieve permissions",
            error: error.message,
        });
    }
};

/**
 * BULK GENERATE PERMISSIONS FOR A MODULE
 * Creates all 4 CRUD permissions for a given module at once.
 * Body: { moduleId: 1 }
 */
export const bulkGeneratePermissions = async (req, res) => {
    try {
        const { moduleId } = req.body;

        if (!moduleId) {
            return res.status(400).json({
                success: false,
                message: "moduleId is required",
            });
        }

        const mod = await Module.findByPk(moduleId);
        if (!mod) {
            return res.status(404).json({
                success: false,
                message: "Module not found",
            });
        }

        const actions = ["create", "read", "update", "delete"];
        const created = [];
        const skipped = [];

        for (const action of actions) {
            const existing = await Permission.findOne({
                where: { moduleId, action },
            });

            if (existing) {
                skipped.push(action);
            } else {
                const perm = await Permission.create({ moduleId, action });
                created.push(perm);
            }
        }

        return res.status(201).json({
            success: true,
            message: `Generated ${created.length} permissions, skipped ${skipped.length} existing`,
            data: { created, skipped },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Bulk generation failed",
            error: error.message,
        });
    }
};

/**
 * DELETE PERMISSION
 */
export const deletePermission = async (req, res) => {
    try {
        const { id } = req.params;

        const permission = await Permission.findByPk(id);
        if (!permission) {
            return res.status(404).json({
                success: false,
                message: "Permission not found",
            });
        }

        await permission.destroy();

        return res.status(200).json({
            success: true,
            message: "Permission deleted successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to delete permission",
            error: error.message,
        });
    }
};
