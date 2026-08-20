import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

export const Timesheet = sequelize.define(
  "Timesheet",
  {
    id: {
      type: DataTypes.BIGINT,
      autoIncrement: true,
      primaryKey: true,
    },
    employeeId: {
      type: DataTypes.BIGINT,
      allowNull: false,
      field: "employee_id",
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    project: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    task: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    hours: {
      type: DataTypes.DECIMAL(4, 2),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM("Draft", "Submitted", "Approved", "Rejected"),
      allowNull: false,
      defaultValue: "Draft",
    },
    reviewedById: {
      type: DataTypes.BIGINT,
      allowNull: true,
      field: "reviewed_by_id",
    },
    reviewedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: "reviewed_at",
    },
    rejectionReason: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: "rejection_reason",
    },
  },
  {
    tableName: "timesheets",
    timestamps: true,
  }
);
