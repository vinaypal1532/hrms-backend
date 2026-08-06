import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

export const Client = sequelize.define(
    "Client",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },

        // Company Information
        company_name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        industry: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        gst_number: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        pan_number: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        website: {
            type: DataTypes.STRING,
            allowNull: true,
            validate: {
                isUrl: true,
            },
        },
        address: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        city: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        state: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        // Contact Person
        contact_name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        contact_designation: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        contact_mobile: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        contact_email: {
            type: DataTypes.STRING,
            allowNull: false,
            validate: {
                isEmail: true,
            },
        },

        // Billing
        billing_model: {
            type: DataTypes.ENUM(
                "Per Employee",
                "Fixed Monthly",
                "Yearly",
                "Custom"
            ),
            allowNull: false,
            defaultValue: "Per Employee",
        },
        rate_per_employee: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true,
        },

        status: {
            type: DataTypes.BOOLEAN,
            defaultValue: true,
        },
    },
    {
        tableName: "clients",
        timestamps: true,
    }
);

