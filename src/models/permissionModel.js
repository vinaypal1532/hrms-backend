import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

export const Permission = sequelize.define(
    'Permission',
    {
        id: {
            type: DataTypes.BIGINT,
            autoIncrement: true,
            primaryKey: true
        },
        moduleId: {
            type: DataTypes.BIGINT,
            allowNull: false,
            field: 'module_id',
            references: {
                model: 'modules',
                key: 'id'
            },
            onDelete: 'CASCADE'
        },
        action: {
            type: DataTypes.ENUM('create', 'read', 'update', 'delete'),
            allowNull: false
        }
    },
    {
        timestamps: true,
        tableName: 'permissions',
        indexes: [
            {
                unique: true,
                fields: ['module_id', 'action']
            }
        ]
    }
);
