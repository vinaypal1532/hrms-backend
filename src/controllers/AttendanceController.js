import { Op } from "sequelize";
import { Attendance, User } from "../models/associations.js";

// ─── helpers ──────────────────────────────────────────────────────────────────

/** Calculate decimal hours between two TIME strings "HH:MM" */
function calcHours(checkIn, checkOut) {
  if (!checkIn || !checkOut) return null;
  const [inH, inM] = checkIn.split(":").map(Number);
  const [outH, outM] = checkOut.split(":").map(Number);
  const diff = (outH * 60 + outM - (inH * 60 + inM)) / 60;
  return diff > 0 ? parseFloat(diff.toFixed(2)) : null;
}

const userInclude = {
  model: User,
  as: "employee",
  attributes: ["id", "name", "email"],
};

// ─── CREATE ───────────────────────────────────────────────────────────────────

export const createAttendance = async (req, res) => {
  try {
    const { employee_id, date, check_in, check_out, status, notes } = req.body;

    if (!employee_id || !date || !status) {
      return res
        .status(400)
        .json({ success: false, message: "employee_id, date and status are required." });
    }

    const hoursWorked = calcHours(check_in, check_out);

    const record = await Attendance.create({
      employeeId: employee_id,
      date,
      checkIn: check_in || null,
      checkOut: check_out || null,
      status,
      hoursWorked,
      notes: notes || null,
    });

    return res.status(201).json({ success: true, message: "Attendance recorded.", data: record });
  } catch (error) {
    if (error.name === "SequelizeUniqueConstraintError") {
      return res
        .status(409)
        .json({ success: false, message: "Attendance already exists for this employee on this date." });
    }
    return res.status(500).json({ success: false, message: "Failed to create attendance.", error: error.message });
  }
};

// ─── GET ALL (with optional date & search filters) ────────────────────────────

export const getAllAttendance = async (req, res) => {
  try {
    const { date, search, status } = req.query;

    const where = {};
    if (date) where.date = date;
    if (status) where.status = status;

    const userWhere = {};
    if (search) userWhere.name = { [Op.like]: `%${search}%` };

    const records = await Attendance.findAll({
      where,
      include: [{ ...userInclude, where: Object.keys(userWhere).length ? userWhere : undefined, required: !!search }],
      order: [["date", "DESC"], ["id", "DESC"]],
    });

    // ── summary stats ──
    const total = records.length;
    const present = records.filter((r) => r.status === "Present").length;
    const absent = records.filter((r) => r.status === "Absent").length;
    const avgHours =
      records.length > 0
        ? (records.reduce((sum, r) => sum + parseFloat(r.hoursWorked || 0), 0) / records.length).toFixed(2)
        : 0;

    return res.status(200).json({
      success: true,
      summary: { total, present, absent, avgHours: parseFloat(avgHours) },
      data: records,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch attendance.", error: error.message });
  }
};

// ─── GET BY ID ────────────────────────────────────────────────────────────────

export const getAttendanceById = async (req, res) => {
  try {
    const record = await Attendance.findByPk(req.params.id, { include: [userInclude] });
    if (!record) return res.status(404).json({ success: false, message: "Record not found." });
    return res.status(200).json({ success: true, data: record });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch record.", error: error.message });
  }
};

// ─── UPDATE ───────────────────────────────────────────────────────────────────

export const updateAttendance = async (req, res) => {
  try {
    const record = await Attendance.findByPk(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: "Record not found." });

    const { employee_id, date, check_in, check_out, status, notes } = req.body;

    const newCheckIn = check_in !== undefined ? check_in : record.checkIn;
    const newCheckOut = check_out !== undefined ? check_out : record.checkOut;
    const hoursWorked = calcHours(newCheckIn, newCheckOut);

    await record.update({
      employeeId: employee_id ?? record.employeeId,
      date: date ?? record.date,
      checkIn: newCheckIn,
      checkOut: newCheckOut,
      status: status ?? record.status,
      hoursWorked,
      notes: notes !== undefined ? notes : record.notes,
    });

    return res.status(200).json({ success: true, message: "Attendance updated.", data: record });
  } catch (error) {
    if (error.name === "SequelizeUniqueConstraintError") {
      return res
        .status(409)
        .json({ success: false, message: "Attendance already exists for this employee on this date." });
    }
    return res.status(500).json({ success: false, message: "Failed to update attendance.", error: error.message });
  }
};

// ─── DELETE ───────────────────────────────────────────────────────────────────

export const deleteAttendance = async (req, res) => {
  try {
    const record = await Attendance.findByPk(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: "Record not found." });
    await record.destroy();
    return res.status(200).json({ success: true, message: "Attendance record deleted." });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to delete attendance.", error: error.message });
  }
};

// ─── EXPORT (CSV) ─────────────────────────────────────────────────────────────

export const exportAttendance = async (req, res) => {
  try {
    const { date } = req.query;
    const where = {};
    if (date) where.date = date;

    const records = await Attendance.findAll({
      where,
      include: [userInclude],
      order: [["date", "DESC"]],
    });

    const header = "Employee Name,Employee ID,Date,Check In,Check Out,Hours,Status\n";
    const rows = records
      .map((r) => {
        const name = r.employee?.name || "";
        const empId = r.employee?.id || "";
        return `"${name}","${empId}","${r.date}","${r.checkIn || ""}","${r.checkOut || ""}","${r.hoursWorked || ""}","${r.status}"`;
      })
      .join("\n");

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename="attendance_${date || "all"}.csv"`);
    return res.send(header + rows);
  } catch (error) {
    return res.status(500).json({ success: false, message: "Export failed.", error: error.message });
  }
};
