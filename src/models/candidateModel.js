import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

export const Candidate = sequelize.define(
    "Candidate",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },

        full_name: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
            validate: {
                isEmail: true,
            },
        },

        phone: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        position_applied: {
            type: DataTypes.STRING,
            allowNull: false,
        },

        years_of_experience: {
            type: DataTypes.DECIMAL(4, 1),
            allowNull: false,
            defaultValue: 0,
        },

        status: {
            type: DataTypes.ENUM(
                "Applied",
                "Screening",
                "Interview",
                "Offer",
                "Hired",
                "Rejected"
            ),
            allowNull: false,
            defaultValue: "Applied",
        },

        applied_date: {
            type: DataTypes.DATEONLY,
            allowNull: false,
            defaultValue: DataTypes.NOW,
        },

        remarks: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
    },
    {
        tableName: "candidates",
        timestamps: true,
    }
);

