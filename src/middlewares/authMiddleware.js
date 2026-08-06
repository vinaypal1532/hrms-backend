import jwt from "jsonwebtoken";
import { User, Role, Permission, Module } from "../models/associations.js";

/**
 * Authentication Middleware
 * Verifies JWT token and attaches user data with roles & permissions to req.user
 */
export const authenticate = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Access denied. No token provided.",
            });
        }

        const token = authHeader.split(" ")[1];

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Fetch user with roles and permissions
        const user = await User.findByPk(decoded.id, {
            attributes: { exclude: ["password"] },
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
                message: "User not found. Token may be invalid.",
            });
        }

        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: "Your account is deactivated. Please contact admin.",
            });
        }

        // Build a flat permissions set for easy lookup: "module_slug:action"
        const permissions = new Set();
        const roleNames = [];

        if (user.roles) {
            for (const role of user.roles) {
                roleNames.push(role.name);
                if (role.permissions) {
                    for (const permission of role.permissions) {
                        if (permission.module) {
                            permissions.add(`${permission.module.slug}:${permission.action}`);
                        }
                    }
                }
            }
        }

        // Attach user info to request
        req.user = {
            id: user.id,
            name: user.name,
            email: user.email,
            isActive: user.isActive,
            roles: roleNames,
            permissions: permissions,
        };

        next();
    } catch (error) {
        if (error.name === "JsonWebTokenError") {
            return res.status(401).json({
                success: false,
                message: "Invalid token.",
            });
        }
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({
                success: false,
                message: "Token has expired.",
            });
        }

        return res.status(500).json({
            success: false,
            message: "Authentication failed.",
            error: error.message,
        });
    }
};
