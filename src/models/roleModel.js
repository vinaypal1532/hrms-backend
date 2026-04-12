import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

export const roleSchema = sequelize.define(
    'Role',
    {
        id: {
            type: DataTypes.BIGINT,
            autoIncrement: true,
            primaryKey: true
        },
        name: {
            type: DataTypes.STRING
        }
    },
    {
        timestamps: true,
        tableName: 'roles'
    }
)