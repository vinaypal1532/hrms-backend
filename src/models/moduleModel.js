import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

export const Module = sequelize.define(
    "Module",
    {
        id: {
            type: DataTypes.BIGINT,
            primaryKey: true,
            autoIncrement: true,
        },

        name: {
            type: DataTypes.STRING(100),
            allowNull: false,
            unique: true,
        },

        slug: {
            type: DataTypes.STRING(100),
            allowNull: false,
            unique: true,
        },

        status: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true,
        },
    },
    {
        tableName: "modules",
        timestamps: true,
    }
);