import { User } from "../models/associations.js";

/**
 * GET dashboard stats
 */
export const getDashboardStats = async (req, res) => {
    try {
        const totalUsers = await User.count();
        const totalActiveUsers = await User.count({ where: { isActive: true } });
        const totalInactiveUsers = totalUsers - totalActiveUsers;

        return res.status(200).json({
            success: true,
            data: {
                totalUsers,
                totalActiveUsers,
                totalInactiveUsers,
            },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch dashboard stats",
            error: error.message,
        });
    }
};
