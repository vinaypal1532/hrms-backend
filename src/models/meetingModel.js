import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

export const Meeting = sequelize.define(
  "Meeting",
  {
    id: {
      type: DataTypes.BIGINT,
      autoIncrement: true,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    meetingDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: "meeting_date",
    },
    startTime: {
      type: DataTypes.TIME,
      allowNull: false,
      field: "start_time",
    },
    endTime: {
      type: DataTypes.TIME,
      allowNull: true,
      field: "end_time",
    },
    location: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    meetingLink: {
      type: DataTypes.STRING,
      allowNull: true,
      field: "meeting_link",
    },
    organizerId: {
      type: DataTypes.BIGINT,
      allowNull: false,
      field: "organizer_id",
    },
    color: {
      type: DataTypes.STRING(20),
      allowNull: true,
      defaultValue: "#4F46E5",
      comment: "Hex color shown on calendar",
    },
    status: {
      type: DataTypes.ENUM("Scheduled", "Completed", "Cancelled"),
      allowNull: false,
      defaultValue: "Scheduled",
    },
  },
  {
    tableName: "meetings",
    timestamps: true,
  }
);
