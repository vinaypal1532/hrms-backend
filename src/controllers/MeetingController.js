import { Op } from "sequelize";
import { Meeting, MeetingAttendee, User } from "../models/associations.js";

const organizerInclude = {
  model: User,
  as: "organizer",
  attributes: ["id", "name", "email"],
};

const attendeesInclude = {
  model: User,
  as: "attendees",
  attributes: ["id", "name", "email"],
  through: { attributes: [] },
};

// ─── CREATE ───────────────────────────────────────────────────────────────────

export const createMeeting = async (req, res) => {
  try {
    const {
      title,
      description,
      meeting_date,
      start_time,
      end_time,
      location,
      meeting_link,
      color,
      attendee_ids = [],
    } = req.body;

    if (!title || !meeting_date || !start_time) {
      return res
        .status(400)
        .json({ success: false, message: "title, meeting_date and start_time are required." });
    }

    const meeting = await Meeting.create({
      title,
      description: description || null,
      meetingDate: meeting_date,
      startTime: start_time,
      endTime: end_time || null,
      location: location || null,
      meetingLink: meeting_link || null,
      organizerId: req.user.id,
      color: color || "#4F46E5",
      status: "Scheduled",
    });

    // Add attendees
    if (attendee_ids.length > 0) {
      const rows = attendee_ids.map((uid) => ({ meetingId: meeting.id, userId: uid }));
      await MeetingAttendee.bulkCreate(rows, { ignoreDuplicates: true });
    }

    const full = await Meeting.findByPk(meeting.id, {
      include: [organizerInclude, attendeesInclude],
    });

    return res.status(201).json({ success: true, message: "Meeting created.", data: full });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to create meeting.", error: error.message });
  }
};

// ─── GET ALL (calendar: filter by month/year; list: filter by status/search) ─

export const getAllMeetings = async (req, res) => {
  try {
    const { month, year, status, search } = req.query;

    const where = {};
    if (status) where.status = status;
    if (search) where.title = { [Op.like]: `%${search}%` };

    if (month && year) {
      const start = `${year}-${String(month).padStart(2, "0")}-01`;
      const end = new Date(year, month, 0).toISOString().split("T")[0]; // last day of month
      where.meetingDate = { [Op.between]: [start, end] };
    } else if (year) {
      where.meetingDate = {
        [Op.between]: [`${year}-01-01`, `${year}-12-31`],
      };
    }

    const meetings = await Meeting.findAll({
      where,
      include: [organizerInclude, attendeesInclude],
      order: [["meetingDate", "ASC"], ["startTime", "ASC"]],
    });

    return res.status(200).json({ success: true, data: meetings });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch meetings.", error: error.message });
  }
};

// ─── GET BY ID ────────────────────────────────────────────────────────────────

export const getMeetingById = async (req, res) => {
  try {
    const meeting = await Meeting.findByPk(req.params.id, {
      include: [organizerInclude, attendeesInclude],
    });
    if (!meeting) return res.status(404).json({ success: false, message: "Meeting not found." });
    return res.status(200).json({ success: true, data: meeting });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch meeting.", error: error.message });
  }
};

// ─── UPDATE ───────────────────────────────────────────────────────────────────

export const updateMeeting = async (req, res) => {
  try {
    const meeting = await Meeting.findByPk(req.params.id);
    if (!meeting) return res.status(404).json({ success: false, message: "Meeting not found." });

    const {
      title,
      description,
      meeting_date,
      start_time,
      end_time,
      location,
      meeting_link,
      color,
      status,
      attendee_ids,
    } = req.body;

    await meeting.update({
      title: title ?? meeting.title,
      description: description !== undefined ? description : meeting.description,
      meetingDate: meeting_date ?? meeting.meetingDate,
      startTime: start_time ?? meeting.startTime,
      endTime: end_time !== undefined ? end_time : meeting.endTime,
      location: location !== undefined ? location : meeting.location,
      meetingLink: meeting_link !== undefined ? meeting_link : meeting.meetingLink,
      color: color ?? meeting.color,
      status: status ?? meeting.status,
    });

    // Replace attendees if provided
    if (Array.isArray(attendee_ids)) {
      await MeetingAttendee.destroy({ where: { meetingId: meeting.id } });
      if (attendee_ids.length > 0) {
        const rows = attendee_ids.map((uid) => ({ meetingId: meeting.id, userId: uid }));
        await MeetingAttendee.bulkCreate(rows, { ignoreDuplicates: true });
      }
    }

    const updated = await Meeting.findByPk(meeting.id, {
      include: [organizerInclude, attendeesInclude],
    });

    return res.status(200).json({ success: true, message: "Meeting updated.", data: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update meeting.", error: error.message });
  }
};

// ─── DELETE ───────────────────────────────────────────────────────────────────

export const deleteMeeting = async (req, res) => {
  try {
    const meeting = await Meeting.findByPk(req.params.id);
    if (!meeting) return res.status(404).json({ success: false, message: "Meeting not found." });
    await MeetingAttendee.destroy({ where: { meetingId: meeting.id } });
    await meeting.destroy();
    return res.status(200).json({ success: true, message: "Meeting deleted." });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to delete meeting.", error: error.message });
  }
};
