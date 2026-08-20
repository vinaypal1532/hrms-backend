import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

/**
 * Junction table: which users are attendees of a meeting
 */
export const MeetingAttendee = sequelize.define(
  "MeetingAttendee",
  {
    id: {
      type: DataTypes.BIGINT,
      autoIncrement: true,
      primaryKey: true,
    },
    meetingId: {
      type: DataTypes.BIGINT,
      allowNull: false,
      field: "meeting_id",
    },
    userId: {
      type: DataTypes.BIGINT,
      allowNull: false,
      field: "user_id",
    },
  },
  {
    tableName: "meeting_attendees",
    timestamps: false,
    indexes: [
      {
        unique: true,
        fields: ["meeting_id", "user_id"],
        name: "unique_meeting_user",
      },
    ],
  }
);
