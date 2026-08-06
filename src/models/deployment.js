import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

export const Deployment = sequelize.define(
    "Deployment",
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

        client_id: {
            type: DataTypes.BIGINT,
            allowNull: false,
            references: {
                model: "clients",
                key: "id",
            },
            onUpdate: "CASCADE",
            onDelete: "CASCADE",
        },

        project_name: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        client_location: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        start_date: {
            type: DataTypes.DATEONLY,
            allowNull: false,
        },

        end_date: {
            type: DataTypes.DATEONLY,
            allowNull: true,
        },

        billing_type: {
            type: DataTypes.ENUM(
                "Hourly",
                "Daily",
                "Monthly",
                "Fixed Price"
            ),
            allowNull: false,
        },

        overtime_rate: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            defaultValue: 0,
        },

        employee_pay_rate: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        },

        client_billing_rate: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        },

        notes: {
            type: DataTypes.TEXT,
            allowNull: true,
        },

        status: {
            type: DataTypes.ENUM(
                "Active",
                "Completed",
                "On Hold",
                "Cancelled"
            ),
            defaultValue: "Active",
        },
    },
    {
        tableName: "deployments",
        timestamps: true,
    }
);