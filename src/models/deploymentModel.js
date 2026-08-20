import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

export const Deployment = sequelize.define(
  "Deployment",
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
    clientId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "client_id",
    },
    clientLocation: {
      type: DataTypes.STRING,
      allowNull: false,
      field: "client_location",
    },
    startDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: "start_date",
    },
    endDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      field: "end_date",
    },
    billingType: {
      type: DataTypes.ENUM("Per Employee", "Monthly Fixed", "Yearly", "Custom"),
      allowNull: false,
      field: "billing_type",
    },
    employeePayRate: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      field: "employee_pay_rate",
      comment: "Monthly pay to employee (INR)",
    },
    clientBillingRate: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      field: "client_billing_rate",
      comment: "Monthly amount billed to client (INR)",
    },
    overtimeRate: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
      defaultValue: 0,
      field: "overtime_rate",
      comment: "Overtime rate per hour (INR)",
    },
    profitMargin: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      field: "profit_margin",
      comment: "Calculated: ((billing - pay) / billing) * 100",
    },
    status: {
      type: DataTypes.ENUM("Active", "Inactive", "Completed", "Terminated"),
      allowNull: false,
      defaultValue: "Active",
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: "deployments",
    timestamps: true,
    hooks: {
      beforeCreate: (deployment) => {
        if (deployment.clientBillingRate && deployment.employeePayRate) {
          const margin =
            ((deployment.clientBillingRate - deployment.employeePayRate) /
              deployment.clientBillingRate) *
            100;
          deployment.profitMargin = parseFloat(margin.toFixed(2));
        }
      },
      beforeUpdate: (deployment) => {
        if (deployment.clientBillingRate && deployment.employeePayRate) {
          const margin =
            ((deployment.clientBillingRate - deployment.employeePayRate) /
              deployment.clientBillingRate) *
            100;
          deployment.profitMargin = parseFloat(margin.toFixed(2));
        }
      },
    },
  }
);
