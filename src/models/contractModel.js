import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

export const Contract = sequelize.define(
  "Contract",
  {
    id: { type: DataTypes.BIGINT, autoIncrement: true, primaryKey: true },
    contractNumber: { type: DataTypes.STRING, allowNull: false, unique: true, field: "contract_number" },
    clientId: { type: DataTypes.INTEGER, allowNull: false, field: "client_id" },
    startDate: { type: DataTypes.DATEONLY, allowNull: false, field: "start_date" },
    endDate: { type: DataTypes.DATEONLY, allowNull: false, field: "end_date" },
    renewalReminderDays: { type: DataTypes.INTEGER, allowNull: true, field: "renewal_reminder_days" },
    rateCard: { type: DataTypes.TEXT, allowNull: true, field: "rate_card" },
    terms: { type: DataTypes.TEXT, allowNull: true },
    status: { type: DataTypes.BOOLEAN, defaultValue: true },
  },
  { tableName: "contracts", timestamps: true }
);
