import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

export const PerformanceReview = sequelize.define(
    "PerformanceReview",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },

        employee_id: {
            type: DataTypes.BIGINT,
            allowNull: false,
            references: {
                model: "users",
                key: "id",
            },
            onUpdate: "CASCADE",
            onDelete: "CASCADE",
        },

        review_period: {
            type: DataTypes.STRING,
            allowNull: false,
            // Example: Q1 2026, Jan 2026, Annual 2026
        },

        overall_rating: {
            type: DataTypes.DECIMAL(2, 1),
            allowNull: false,
            validate: {
                min: 1,
                max: 5,
            },
        },

        strengths: {
            type: DataTypes.TEXT,
            allowNull: true,
        },

        areas_for_improvement: {
            type: DataTypes.TEXT,
            allowNull: true,
        },

        goals_for_next_period: {
            type: DataTypes.TEXT,
            allowNull: true,
        },

        status: {
            type: DataTypes.ENUM(
                "Draft",
                "Completed",
                "Approved"
            ),
            defaultValue: "Draft",
        },
    },
    {
        tableName: "performance_reviews",
        timestamps: true,
    }
);