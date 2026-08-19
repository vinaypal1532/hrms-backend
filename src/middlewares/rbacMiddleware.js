/**
 * RBAC Middleware — Permission Checker
 * 
 * Factory function that returns middleware to check if the authenticated user
 * has the required permission for a specific module and action.
 * 
 * Usage in routes:
 *   router.get("/employees", authenticate, checkPermission("employees", "read"), getAll);
 *   router.post("/employees", authenticate, checkPermission("employees", "create"), create);
 *   router.put("/employees/:id", authenticate, checkPermission("employees", "update"), update);
 *   router.delete("/employees/:id", authenticate, checkPermission("employees", "delete"), remove);
 * 
 * @param {string} moduleSlug - The module slug (e.g., "employees", "payroll", "leave")
 * @param {string} action - The action (e.g., "create", "read", "update", "delete")
 * @returns {Function} Express middleware
 */
export const checkPermission = (moduleSlug, action) => {
    return (req, res, next) => {
        try {
            // Authentication check
            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    message: "Authentication required.",
                });
            }

            const requiredPermission = `${moduleSlug}:${action}`;

            // ADMIN / SUPER ADMIN = FULL ACCESS
            const isAdmin = req.user.roles?.some(
                (role) =>
                    role?.toLowerCase() === "admin" ||
                    role?.toLowerCase() === "super admin"
            );

            if (isAdmin) {
                return next();
            }

            // NORMAL USER = CHECK PERMISSION
            if (
                req.user.permissions &&
                req.user.permissions.has(requiredPermission)
            ) {
                return next();
            }

            // ACCESS DENIED
            return res.status(403).json({
                success: false,
                message: `Access denied. You need '${action}' permission on '${moduleSlug}' module.`,
                required: requiredPermission,
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: "Permission check failed.",
                error: error.message,
            });
        }
    };
};

/**
 * Check if user has ANY of the given roles
 * 
 * Usage:
 *   router.get("/admin-only", authenticate, checkRole("Super Admin", "HR Manager"), handler);
 * 
 * @param  {...string} roles - Role names to check
 * @returns {Function} Express middleware
 */
export const checkRole = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Authentication required.",
            });
        }

        const hasRole = req.user.roles && req.user.roles.some(role => roles.includes(role));

        if (!hasRole) {
            return res.status(403).json({
                success: false,
                message: `Access denied. Required role(s): ${roles.join(", ")}`,
            });
        }

        next();
    };
};
