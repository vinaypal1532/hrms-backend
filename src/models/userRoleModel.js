import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

export const userRoleSchema = sequelize.define(
    'userRole',
    {
        id: {
            type: DataTypes.BIGINT,
            autoIncrement: true,
            primaryKey: true
        },
        userId: {
            type: DataTypes.BIGINT,
        },
        roleId: {
            type: DataTypes.BIGINT
        },
        readAccess: {
            type: DataTypes.BOOLEAN,
            defaultValue: false
        },
        writeAccess: {
            type: DataTypes.BOOLEAN,
            defaultValue: false
        },
        deleteAccess: {
            type: DataTypes.BOOLEAN,
            defaultValue: false
        }
    },
    {
        timestamps: true,
        tableName: 'userRoles'
    }
)