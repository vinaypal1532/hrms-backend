import { Op } from "sequelize";
import { Leave, User } from "../models/associations.js";

// ─── helpers ──────────────────────────────────────────────────────────────────

/** Inclusive business-day count (simple calendar days for now) */
function calcDuration(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (isNaN(start) || isNaN(end) || end < start) return 0;
  return Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;
}

const employeeInclude = {
  model: User,
  as: "employee",
  attributes: ["id", "name", "email"],
};

const approverInclude = {
  model: User,
  as: "approver",
  attributes: ["id", "name"],
};

// ─── CREATE ───────────────────────────────────────────────────────────────────

export const createLeave = async (req, res) => {
  try {
    const { employee_id, leave_type, start_date, end_date, reason } = req.body;

    if (!employee_id || !leave_type || !start_date || !end_date) {
      return res.status(400).json({
        success: false,
        message: "employee_id, leave_type, start_date and end_date are required.",
      });
    }

    const duration = calcDuration(start_date, end_date);
    if (duration <= 0) {
      return res.status(400).json({ success: false, message: "end_date must be on or after start_date." });
    }

    const leave = await Leave.create({
      employeeId: employee_id,
      leaveType: leave_type,
      startDate: start_date,
      endDate: end_date,
      duration,
      reason: reason || null,
      status: "Pending",
    });

    return res.status(201).json({ success: true, message: "Leave request submitted.", data: leave });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to create leave request.", error: error.message });
  }
};

// ─── GET ALL (filterable by status / employee search) ────────────────────────

export const getAllLeaves = async (req, res) => {
  try {
    const { status, search, employee_id } = req.query;

    const where = {};
    if (status && status !== "All") where.status = status;
    if (employee_id) where.employeeId = employee_id;

    const userWhere = {};
    if (search) userWhere.name = { [Op.like]: `%${search}%` };

    const leaves = await Leave.findAll({
      where,
      include: [
        {
          ...employeeInclude,
          where: Object.keys(userWhere).length ? userWhere : undefined,
          required: !!search,
        },
        { ...approverInclude, required: false },
      ],
      order: [["createdAt", "DESC"]],
    });

    // ── summary stats ──
    const total = leaves.length;
    const pending = leaves.filter((l) => l.status === "Pending").length;
    const approved = leaves.filter((l) => l.status === "Approved").length;
    const rejected = leaves.filter((l) => l.status === "Rejected").length;

    return res.status(200).json({
      success: true,
      summary: { total, pending, approved, rejected },
      data: leaves,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch leave requests.", error: error.message });
  }
};

// ─── GET BY ID ────────────────────────────────────────────────────────────────

export const getLeaveById = async (req, res) => {
  try {
    const leave = await Leave.findByPk(req.params.id, {
      include: [
        { ...employeeInclude },
        { ...approverInclude, required: false },
      ],
    });
    if (!leave) return res.status(404).json({ success: false, message: "Leave request not found." });
    return res.status(200).json({ success: true, data: leave });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch leave request.", error: error.message });
  }
};

// ─── UPDATE ───────────────────────────────────────────────────────────────────

export const updateLeave = async (req, res) => {
  try {
    const leave = await Leave.findByPk(req.params.id);
    if (!leave) return res.status(404).json({ success: false, message: "Leave request not found." });

    if (leave.status !== "Pending") {
      return res.status(400).json({ success: false, message: "Only pending leave requests can be edited." });
    }

    const { leave_type, start_date, end_date, reason } = req.body;

    const newStart = start_date ?? leave.startDate;
    const newEnd = end_date ?? leave.endDate;
    const duration = calcDuration(newStart, newEnd);

    await leave.update({
      leaveType: leave_type ?? leave.leaveType,
      startDate: newStart,
      endDate: newEnd,
      duration,
      reason: reason !== undefined ? reason : leave.reason,
    });

    return res.status(200).json({ success: true, message: "Leave request updated.", data: leave });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update leave request.", error: error.message });
  }
};

// ─── DELETE ───────────────────────────────────────────────────────────────────

export const deleteLeave = async (req, res) => {
  try {
    const leave = await Leave.findByPk(req.params.id);
    if (!leave) return res.status(404).json({ success: false, message: "Leave request not found." });
    await leave.destroy();
    return res.status(200).json({ success: true, message: "Leave request deleted." });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to delete leave request.", error: error.message });
  }
};

// ─── APPROVE ─────────────────────────────────────────────────────────────────

export const approveLeave = async (req, res) => {
  try {
    const leave = await Leave.findByPk(req.params.id);
    if (!leave) return res.status(404).json({ success: false, message: "Leave request not found." });
    if (leave.status !== "Pending") {
      return res.status(400).json({ success: false, message: `Leave is already ${leave.status.toLowerCase()}.` });
    }

    await leave.update({
      status: "Approved",
      approvedById: req.user.id,
      approvedAt: new Date(),
      rejectionReason: null,
    });

    return res.status(200).json({ success: true, message: "Leave approved.", data: leave });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to approve leave.", error: error.message });
  }
};

// ─── REJECT ──────────────────────────────────────────────────────────────────

export const rejectLeave = async (req, res) => {
  try {
    const leave = await Leave.findByPk(req.params.id);
    if (!leave) return res.status(404).json({ success: false, message: "Leave request not found." });
    if (leave.status !== "Pending") {
      return res.status(400).json({ success: false, message: `Leave is already ${leave.status.toLowerCase()}.` });
    }

    const { rejection_reason } = req.body;

    await leave.update({
      status: "Rejected",
      approvedById: req.user.id,
      approvedAt: new Date(),
      rejectionReason: rejection_reason || null,
    });

    return res.status(200).json({ success: true, message: "Leave rejected.", data: leave });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to reject leave.", error: error.message });
  }
};
