import { Role, Permission, Module, RolePermission } from "../models/associations.js";

/**
 * CREATE ROLE
 */
export const createRole = async (req, res) => {
    try {
        const { name, description, status } = req.body;

        if (!name) {
            return res.status(400).json({
                success: false,
                message: "Role name is required",
            });
        }

        // Check existing
        const existing = await Role.findOne({ where: { name } });
        if (existing) {
            return res.status(409).json({
                success: false,
                message: "Role name already exists",
            });
        }

        const role = await Role.create({
            name,
            description: description || null,
            status: status !== undefined ? status : true,
        });

        return res.status(201).json({
            success: true,
            message: "Role created successfully",
            data: role,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Role creation failed",
            error: error.message,
        });
    }
};

/**
 * GET ALL ROLES
 */
export const getAllRoles = async (req, res) => {
    try {
        const roles = await Role.findAll({
            include: [
                {
                    model: Permission,
                    as: "permissions",
                    through: { attributes: [] },
                    include: [
                        {
                            model: Module,
                            as: "module",
                            attributes: ["id", "name", "slug"]
                        }
                    ]
                }
            ],
            order: [["id", "ASC"]],
        });

        return res.status(200).json({
            success: true,
            data: roles,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to retrieve roles",
            error: error.message,
        });
    }
};

/**
 * GET ROLE BY ID
 */
export const getRoleById = async (req, res) => {
    try {
        const { id } = req.params;

        const role = await Role.findByPk(id, {
            include: [
                {
                    model: Permission,
                    as: "permissions",
                    through: { attributes: [] },
                    include: [
                        {
                            model: Module,
                            as: "module",
                            attributes: ["id", "name", "slug"]
                        }
                    ]
                }
            ],
        });

        if (!role) {
            return res.status(404).json({
                success: false,
                message: "Role not found",
            });
        }

        return res.status(200).json({
            success: true,
            data: role,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to retrieve role",
            error: error.message,
        });
    }
};

/**
 * UPDATE ROLE
 */
export const updateRole = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, status } = req.body;

        const role = await Role.findByPk(id);
        if (!role) {
            return res.status(404).json({
                success: false,
                message: "Role not found",
            });
        }

        // Check name uniqueness if changing
        if (name && name !== role.name) {
            const existing = await Role.findOne({ where: { name } });
            if (existing) {
                return res.status(409).json({
                    success: false,
                    message: "Role name already exists",
                });
            }
        }

        await role.update({
            name: name || role.name,
            description: description !== undefined ? description : role.description,
            status: status !== undefined ? status : role.status,
        });

        return res.status(200).json({
            success: true,
            message: "Role updated successfully",
            data: role,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update role",
            error: error.message,
        });
    }
};

/**
 * DELETE ROLE
 */
export const deleteRole = async (req, res) => {
    try {
        const { id } = req.params;

        const role = await Role.findByPk(id);
        if (!role) {
            return res.status(404).json({
                success: false,
                message: "Role not found",
            });
        }

        await role.destroy();

        return res.status(200).json({
            success: true,
            message: "Role deleted successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to delete role",
            error: error.message,
        });
    }
};

/**
 * ASSIGN PERMISSIONS TO ROLE
 * Body: { permissionIds: [1, 2, 3, ...] }
 * This replaces all existing permissions for the role.
 */
export const assignPermissions = async (req, res) => {
    try {
        const { id } = req.params;
        const { permissionIds } = req.body;

        if (!permissionIds || !Array.isArray(permissionIds)) {
            return res.status(400).json({
                success: false,
                message: "permissionIds array is required",
            });
        }

        const role = await Role.findByPk(id);
        if (!role) {
            return res.status(404).json({
                success: false,
                message: "Role not found",
            });
        }

        // Validate all permissions exist
        const permissions = await Permission.findAll({
            where: { id: permissionIds },
        });

        if (permissions.length !== permissionIds.length) {
            return res.status(400).json({
                success: false,
                message: "Some permission IDs are invalid",
            });
        }

        // Remove existing and set new permissions
        await RolePermission.destroy({ where: { roleId: id } });

        const rolePermissions = permissionIds.map((permissionId) => ({
            roleId: id,
            permissionId,
        }));

        await RolePermission.bulkCreate(rolePermissions);

        // Fetch updated role with permissions
        const updatedRole = await Role.findByPk(id, {
            include: [
                {
                    model: Permission,
                    as: "permissions",
                    through: { attributes: [] },
                    include: [
                        {
                            model: Module,
                            as: "module",
                            attributes: ["id", "name", "slug"]
                        }
                    ]
                }
            ],
        });

        return res.status(200).json({
            success: true,
            message: "Permissions assigned successfully",
            data: updatedRole,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to assign permissions",
            error: error.message,
        });
    }
};
