import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

export const EmployeeProfile = sequelize.define(
    "EmployeeProfile",
    {
        id: {
            type: DataTypes.BIGINT,
            autoIncrement: true,
            primaryKey: true,
        },

        userId: {
            type: DataTypes.BIGINT,
            allowNull: false,
            unique: true,
            field: "user_id",
        },

        phone: {
            type: DataTypes.STRING(20),
            allowNull: false,
        },

        alternatePhone: {
            type: DataTypes.STRING(20),
            allowNull: true,
            field: "alternate_phone",
        },

        dateOfBirth: {
            type: DataTypes.DATEONLY,
            allowNull: true,
            field: "date_of_birth",
        },

        gender: {
            type: DataTypes.ENUM(
                "Male",
                "Female",
                "Other"
            ),
            allowNull: true,
        },

        bloodGroup: {
            type: DataTypes.STRING(5),
            allowNull: true,
            field: "blood_group",
        },

        nationality: {
            type: DataTypes.STRING(100),
            allowNull: true,
            defaultValue: "Indian",
        },

        currentAddress: {
            type: DataTypes.TEXT,
            allowNull: true,
            field: "current_address",
        },

        emergencyContactName: {
            type: DataTypes.STRING(150),
            allowNull: true,
            field: "emergency_contact_name",
        },

        emergencyContactPhone: {
            type: DataTypes.STRING(20),
            allowNull: true,
            field: "emergency_contact_phone",
        },
    },
    {
        tableName: "employee_profiles",
        timestamps: true,
    }
);