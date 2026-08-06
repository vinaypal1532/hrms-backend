import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

export const RolePermission = sequelize.define(
    'RolePermission',
    {
        id: {
            type: DataTypes.BIGINT,
            autoIncrement: true,
            primaryKey: true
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
        },
        permissionId: {
            type: DataTypes.BIGINT,
            allowNull: false,
            field: 'permission_id',
            references: {
                model: 'permissions',
                key: 'id'
            },
            onDelete: 'CASCADE'
        }
    },
    {
        timestamps: true,
        tableName: 'role_permissions',
        indexes: [
            {
                unique: true,
                fields: ['role_id', 'permission_id']
            }
        ]
    }
);
