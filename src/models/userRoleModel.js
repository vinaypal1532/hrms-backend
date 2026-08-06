import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

export const UserRole = sequelize.define(
    'UserRole',
    {
        id: {
            type: DataTypes.BIGINT,
            autoIncrement: true,
            primaryKey: true
        },
        userId: {
            type: DataTypes.BIGINT,
            allowNull: false,
            field: 'user_id',
            references: {
                model: 'users',
                key: 'id'
            },
            onDelete: 'CASCADE'
        },
        roleId: {
            type: DataTypes.BIGINT,
            allowNull: false,
            field: 'role_id',
            references: {
                model: 'roles',
                key: 'id'
            },
            onDelete: 'CASCADE'
        }
    },
    {
        timestamps: true,
        tableName: 'user_roles',
        indexes: [
            {
                unique: true,
                fields: ['user_id', 'role_id']
            }
        ]
    }
);