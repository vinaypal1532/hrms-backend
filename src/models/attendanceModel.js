import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

export const Attendance = sequelize.define(
  "Attendance",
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
    checkIn: {
      type: DataTypes.TIME,
      allowNull: true,
      field: "check_in",
    },
    checkOut: {
      type: DataTypes.TIME,
      allowNull: true,
      field: "check_out",
    },
    status: {
      type: DataTypes.ENUM("Present", "Absent", "Late", "Half Day", "Leave"),
      allowNull: false,
      defaultValue: "Present",
    },
    hoursWorked: {
      type: DataTypes.DECIMAL(4, 2),
      allowNull: true,
      field: "hours_worked",
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: "attendance",
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ["employee_id", "date"],
        name: "unique_employee_date",
      },
    ],
  }
);
