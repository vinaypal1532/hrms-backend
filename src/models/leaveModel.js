import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

export const Leave = sequelize.define(
  "Leave",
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
    leaveType: {
      type: DataTypes.ENUM("Casual", "Sick", "Earned", "Maternity", "Paternity", "Unpaid"),
      allowNull: false,
      field: "leave_type",
    },
    startDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: "start_date",
    },
    endDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: "end_date",
    },
    duration: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: "Number of days",
    },
    reason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM("Pending", "Approved", "Rejected"),
      allowNull: false,
      defaultValue: "Pending",
    },
    approvedById: {
      type: DataTypes.BIGINT,
      allowNull: true,
      field: "approved_by_id",
    },
    approvedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: "approved_at",
    },
    rejectionReason: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: "rejection_reason",
    },
  },
  {
    tableName: "leaves",
    timestamps: true,
  }
);
