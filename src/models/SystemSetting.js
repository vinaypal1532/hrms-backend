import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

export const SystemSetting = sequelize.define(
    "SystemSetting",
    {
        id: {
            type: DataTypes.BIGINT,
            autoIncrement: true,
            primaryKey: true,
        },

        // Unique setting identifier
        setting_key: {
            type: DataTypes.STRING(100),
            allowNull: false,
            unique: true,
        },

        // Actual value stored as string
        setting_value: {
            type: DataTypes.TEXT,
            allowNull: true,
        },

        // Helps frontend/backend understand the value
        setting_type: {
            type: DataTypes.ENUM(
                "string",
                "integer",
                "number",
                "boolean",
                "time",
                "json"
            ),
            allowNull: false,
            defaultValue: "string",
        },

        // company / attendance / leave / notification / payroll
        category: {
            type: DataTypes.STRING(50),
            allowNull: false,
        },

        // Human-readable name
        label: {
            type: DataTypes.STRING(150),
            allowNull: false,
        },

        description: {
            type: DataTypes.TEXT,
            allowNull: true,
        },

        // Whether setting can currently be changed
        is_editable: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true,
        },

        // Whether setting is active
        is_active: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true,
        },

        // Controls frontend ordering
        sort_order: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0,
        },
    },
    {
        tableName: "system_settings",
        timestamps: true,
        underscored: true,

        indexes: [
            {
                unique: true,
                fields: ["setting_key"],
            },
            {
                fields: ["category"],
            },
        ],
    }
);