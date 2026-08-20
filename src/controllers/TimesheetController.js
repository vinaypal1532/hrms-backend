import { Op, fn, col, literal } from "sequelize";
import { Timesheet, User } from "../models/associations.js";

const employeeInclude = {
  model: User,
  as: "employee",
  attributes: ["id", "name", "email"],
};

const reviewerInclude = {
  model: User,
  as: "reviewer",
  attributes: ["id", "name"],
};

// ─── CREATE (draft or submit) ─────────────────────────────────────────────────

export const createTimesheet = async (req, res) => {
  try {
    const { date, project, task, hours, description, status } = req.body;

    if (!date || !project || !task || hours === undefined) {
      return res
        .status(400)
        .json({ success: false, message: "date, project, task and hours are required." });
    }

    const allowedStatus = ["Draft", "Submitted"];
    const entryStatus = allowedStatus.includes(status) ? status : "Draft";

    const entry = await Timesheet.create({
      employeeId: req.user.id,
      date,
      project,
      task,
      hours,
      description: description || null,
      status: entryStatus,
    });

    return res.status(201).json({ success: true, message: "Timesheet entry created.", data: entry });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to create timesheet.", error: error.message });
  }
};

// ─── GET ALL (with search, status filter + summary stats) ────────────────────

export const getAllTimesheets = async (req, res) => {
  try {
    const { status, search, employee_id, date } = req.query;

    const where = {};
    if (status && status !== "All Status") where.status = status;
    if (employee_id) where.employeeId = employee_id;
    if (date) where.date = date;

    const userWhere = {};
    if (search) {
      userWhere[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
      ];
    }

    const entries = await Timesheet.findAll({
      where,
      include: [
        {
          ...employeeInclude,
          where: Object.keys(userWhere).length ? userWhere : undefined,
          required: !!search,
        },
        { ...reviewerInclude, required: false },
      ],
      order: [["date", "DESC"], ["id", "DESC"]],
    });

    // ── summary stats ──
    const today = new Date().toISOString().split("T")[0];
    const pendingReview = entries.filter((e) => e.status === "Submitted").length;
    const approved = entries.filter((e) => e.status === "Approved").length;
    const hoursToday = entries
      .filter((e) => e.date === today)
      .reduce((sum, e) => sum + parseFloat(e.hours || 0), 0);

    return res.status(200).json({
      success: true,
      summary: {
        pendingReview,
        approved,
        hoursToday: parseFloat(hoursToday.toFixed(2)),
      },
      data: entries,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch timesheets.", error: error.message });
  }
};

// ─── GET BY ID ────────────────────────────────────────────────────────────────

export const getTimesheetById = async (req, res) => {
  try {
    const entry = await Timesheet.findByPk(req.params.id, {
      include: [employeeInclude, { ...reviewerInclude, required: false }],
    });
    if (!entry) return res.status(404).json({ success: false, message: "Timesheet entry not found." });
    return res.status(200).json({ success: true, data: entry });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch timesheet.", error: error.message });
  }
};

// ─── UPDATE ───────────────────────────────────────────────────────────────────

export const updateTimesheet = async (req, res) => {
  try {
    const entry = await Timesheet.findByPk(req.params.id);
    if (!entry) return res.status(404).json({ success: false, message: "Timesheet entry not found." });

    if (!["Draft", "Rejected"].includes(entry.status)) {
      return res
        .status(400)
        .json({ success: false, message: "Only Draft or Rejected timesheets can be edited." });
    }

    const { date, project, task, hours, description, status } = req.body;

    const allowedStatus = ["Draft", "Submitted"];
    await entry.update({
      date: date ?? entry.date,
      project: project ?? entry.project,
      task: task ?? entry.task,
      hours: hours ?? entry.hours,
      description: description !== undefined ? description : entry.description,
      status: allowedStatus.includes(status) ? status : entry.status,
      // reset rejection if re-submitted
      rejectionReason: status === "Submitted" ? null : entry.rejectionReason,
    });

    return res.status(200).json({ success: true, message: "Timesheet updated.", data: entry });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update timesheet.", error: error.message });
  }
};

// ─── DELETE ───────────────────────────────────────────────────────────────────

export const deleteTimesheet = async (req, res) => {
  try {
    const entry = await Timesheet.findByPk(req.params.id);
    if (!entry) return res.status(404).json({ success: false, message: "Timesheet entry not found." });
    if (!["Draft", "Rejected"].includes(entry.status)) {
      return res.status(400).json({ success: false, message: "Only Draft or Rejected timesheets can be deleted." });
    }
    await entry.destroy();
    return res.status(200).json({ success: true, message: "Timesheet entry deleted." });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to delete timesheet.", error: error.message });
  }
};

// ─── SUBMIT (Draft → Submitted) ───────────────────────────────────────────────

export const submitTimesheet = async (req, res) => {
  try {
    const entry = await Timesheet.findByPk(req.params.id);
    if (!entry) return res.status(404).json({ success: false, message: "Timesheet entry not found." });
    if (entry.status !== "Draft") {
      return res.status(400).json({ success: false, message: "Only Draft timesheets can be submitted." });
    }
    await entry.update({ status: "Submitted", rejectionReason: null });
    return res.status(200).json({ success: true, message: "Timesheet submitted for review.", data: entry });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to submit timesheet.", error: error.message });
  }
};

// ─── APPROVE ─────────────────────────────────────────────────────────────────

export const approveTimesheet = async (req, res) => {
  try {
    const entry = await Timesheet.findByPk(req.params.id);
    if (!entry) return res.status(404).json({ success: false, message: "Timesheet entry not found." });
    if (entry.status !== "Submitted") {
      return res.status(400).json({ success: false, message: "Only Submitted timesheets can be approved." });
    }
    await entry.update({
      status: "Approved",
      reviewedById: req.user.id,
      reviewedAt: new Date(),
      rejectionReason: null,
    });
    return res.status(200).json({ success: true, message: "Timesheet approved.", data: entry });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to approve timesheet.", error: error.message });
  }
};

// ─── REJECT ──────────────────────────────────────────────────────────────────

export const rejectTimesheet = async (req, res) => {
  try {
    const entry = await Timesheet.findByPk(req.params.id);
    if (!entry) return res.status(404).json({ success: false, message: "Timesheet entry not found." });
    if (entry.status !== "Submitted") {
      return res.status(400).json({ success: false, message: "Only Submitted timesheets can be rejected." });
    }
    const { rejection_reason } = req.body;
    await entry.update({
      status: "Rejected",
      reviewedById: req.user.id,
      reviewedAt: new Date(),
      rejectionReason: rejection_reason || null,
    });
    return res.status(200).json({ success: true, message: "Timesheet rejected.", data: entry });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to reject timesheet.", error: error.message });
  }
};
