import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { User, Role, Permission, Module } from "../models/associations.js";

/**
 * Generate JWT token
 */
const generateToken = (payload) => {
    return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "7d" });
};

/**
 * REGISTER
 */
export const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Name, email and password are required",
            });
        }

        // Check existing user
        const existing = await User.findOne({ where: { email } });
        if (existing) {
            return res.status(409).json({
                success: false,
                message: "Email already registered",
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
        });

        // Generate token
        const token = generateToken({
            id: user.id,
            email: user.email,
        });

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
            },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Registration failed",
            error: error.message,
        });
    }
};

/**
 * LOGIN
 */
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email & password required",
            });
        }

        // Find user
        const user = await User.findOne({
            where: { email },
            include: [
                {
                    model: Role,
                    as: "roles",
                    where: { status: true },
                    required: false,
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
                                    attributes: ["id", "name", "slug"],
                                    where: { status: true },
                                    required: true
                                }
                            ]
                        }
                    ]
                }
            ]
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials",
            });
        }

        // Compare password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials",
            });
        }

        // Check active status
        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: "Your account is not active. Please contact admin.",
            });
        }

        // Build permissions list for response
        const permissions = [];
        const roleNames = [];

        if (user.roles) {
            for (const role of user.roles) {
                roleNames.push(role.name);
                if (role.permissions) {
                    for (const perm of role.permissions) {
                        if (perm.module) {
                            permissions.push({
                                module: perm.module.slug,
                                action: perm.action,
                                key: `${perm.module.slug}:${perm.action}`
                            });
                        }
                    }
                }
            }
        }

        // Generate token (include user id and roles)
        const token = generateToken({
            id: user.id,
            email: user.email,
            roles: roleNames,
        });

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                isActive: user.isActive,
                roles: roleNames,
                permissions,
            },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Login failed",
            error: error.message,
        });
    }
};
