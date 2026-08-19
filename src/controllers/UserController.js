import bcrypt from "bcrypt";
import { User, Role, UserRole, Permission, Module, EmployeeProfile } from "../models/associations.js";

/**
 * GET ALL USERS
 */
export const getAllUsers = async (req, res) => {
    try {
        const users = await User.findAll({
            attributes: { exclude: ["password"] },
            include: [
                {
                    model: Role,
                    as: "roles",
                    through: { attributes: [] },
                    attributes: ["id", "name"]
                },
                {
                    model: EmployeeProfile,
                    as: "employeeProfile"
                }
            ],
            order: [["id", "DESC"]],
        });

        return res.status(200).json({
            success: true,
            data: users,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to retrieve users",
            error: error.message,
        });
    }
};

export const getUserById = async (req, res) => {
    try {
        const { id } = req.params;

        const user = await User.findByPk(id, {
            attributes: { exclude: ["password"] },
            include: [
                {
                    model: Role,
                    as: "roles",
                    through: { attributes: [] },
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
                    ]
                },
                {
                    model: EmployeeProfile,
                    as: "employeeProfile"
                }
            ],
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        return res.status(200).json({
            success: true,
            data: user,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to retrieve user",
            error: error.message,
        });
    }
};

/**
 * GET PROFILE (authenticated user)
 */
export const getProfile = async (req, res) => {
    try {
        const userId = req.user.id;

        const user = await User.findByPk(userId, {
            attributes: { exclude: ["password"] },
            include: [
                {
                    model: Role,
                    as: "roles",
                    through: { attributes: [] },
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
                    ]
                },
                {
                    model: EmployeeProfile,
                    as: "employeeProfile"
                }
            ],
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        return res.status(200).json({
            success: true,
            data: user,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to retrieve profile",
            error: error.message,
        });
    }
};

/**
 * UPDATE PROFILE (authenticated user updates own profile)
 */
export const updateProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const { name, email, password } = req.body;

        const user = await User.findByPk(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        // Check email uniqueness if changing
        if (email && email !== user.email) {
            const emailTaken = await User.findOne({ where: { email } });
            if (emailTaken) {
                return res.status(409).json({
                    success: false,
                    message: "Email is already taken",
                });
            }
        }

        const updateData = {};
        if (name) updateData.name = name;
        if (email) updateData.email = email;
        if (password) updateData.password = await bcrypt.hash(password, 10);

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No fields provided for update",
            });
        }

        await user.update(updateData);

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update profile",
            error: error.message,
        });
    }
};

/**
 * UPDATE USER (admin updates any user)
 */
export const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, password, isActive } = req.body;

        const user = await User.findByPk(id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        // Check email uniqueness if changing
        if (email && email !== user.email) {
            const emailTaken = await User.findOne({ where: { email } });
            if (emailTaken) {
                return res.status(409).json({
                    success: false,
                    message: "Email is already taken",
                });
            }
        }

        const updateData = {};
        if (name) updateData.name = name;
        if (email) updateData.email = email;
        if (password) updateData.password = await bcrypt.hash(password, 10);
        if (isActive !== undefined) updateData.isActive = isActive;

        await user.update(updateData);

        return res.status(200).json({
            success: true,
            message: "User updated successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update user",
            error: error.message,
        });
    }
};

/**
 * CREATE USER (admin)
 */
export const createUser = async (req, res) => {
    try {
        const {
            name,
            email,
            password,
            phone,
            alternatePhone,
            dateOfBirth,
            gender,
            bloodGroup,
            nationality,
            currentAddress,
            emergencyContactName,
            emergencyContactPhone,
            roleIds = []
        } = req.body;

        if (!name || !email || !password || !phone) {
            return res.status(400).json({
                success: false,
                message: "Name, email, password and phone are required",
            });
        }

        if (roleIds && !Array.isArray(roleIds)) {
            return res.status(400).json({
                success: false,
                message: "roleIds must be an array",
            });
        }

        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email is already registered",
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await User.create({
            name,
            email,
            password: hashedPassword,
            isActive: true,
        });

        if (roleIds.length > 0) {
            const roles = await Role.findAll({ where: { id: roleIds } });
            if (roles.length !== roleIds.length) {
                return res.status(400).json({
                    success: false,
                    message: "Some role IDs are invalid",
                });
            }

            await UserRole.bulkCreate(
                roleIds.map((roleId) => ({
                    userId: newUser.id,
                    roleId,
                }))
            );
        }

        const profileData = {
            userId: newUser.id,
            phone,
            alternatePhone,
            dateOfBirth,
            gender,
            bloodGroup,
            nationality,
            currentAddress,
            emergencyContactName,
            emergencyContactPhone,
        };

        await EmployeeProfile.create(profileData);

        const userData = await User.findByPk(newUser.id, {
            attributes: { exclude: ["password"] },
            include: [
                {
                    model: Role,
                    as: "roles",
                    through: { attributes: [] },
                    attributes: ["id", "name"],
                },
                {
                    model: EmployeeProfile,
                    as: "employeeProfile"
                }
            ]
        });

        return res.status(201).json({
            success: true,
            message: "User created successfully",
            data: userData,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to create user",
            error: error.message,
        });
    }
};

/**
 * DELETE USER
 */
export const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        const user = await User.findByPk(id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        await user.destroy();

        return res.status(200).json({
            success: true,
            message: "User deleted successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to delete user",
            error: error.message,
        });
    }
};

/**
 * ASSIGN ROLE(S) TO USER
 * Body: { roleIds: [1, 2, ...] }
 * Replaces all existing roles for the user.
 */
export const assignRoles = async (req, res) => {
    try {
        const { id } = req.params;
        const { roleIds } = req.body;

        if (!roleIds || !Array.isArray(roleIds)) {
            return res.status(400).json({
                success: false,
                message: "roleIds array is required",
            });
        }

        const user = await User.findByPk(id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        // Validate all roles exist
        const roles = await Role.findAll({ where: { id: roleIds } });
        if (roles.length !== roleIds.length) {
            return res.status(400).json({
                success: false,
                message: "Some role IDs are invalid",
            });
        }

        // Remove existing and set new roles
        await UserRole.destroy({ where: { userId: id } });

        const userRoles = roleIds.map((roleId) => ({
            userId: id,
            roleId,
        }));

        await UserRole.bulkCreate(userRoles);

        // Fetch updated user with roles
        const updatedUser = await User.findByPk(id, {
            attributes: { exclude: ["password"] },
            include: [
                {
                    model: Role,
                    as: "roles",
                    through: { attributes: [] },
                }
            ],
        });

        return res.status(200).json({
            success: true,
            message: "Roles assigned successfully",
            data: updatedUser,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to assign roles",
            error: error.message,
        });
    }
};

