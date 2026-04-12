import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

export const userSchema = sequelize.define(
    'User',
    {
        id: {
            type: DataTypes.BIGINT,
            autoIncrement: true,
            primaryKey: true
        },
        name: {
            type: DataTypes.STRING,
        },
        email: {
            type: DataTypes.STRING,
            unique: true
        },
        password: {
            type: DataTypes.STRING
        }
    },
    {
        timestamps: true,
        tableName: "users"
    }
)