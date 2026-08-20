import { Op, fn, col, literal } from "sequelize";
import { Deployment, User, Client, EmployeeProfile } from "../models/associations.js";

// ─── shared includes ──────────────────────────────────────────────────────────

const employeeInclude = {
  model: User,
  as: "employee",
  attributes: ["id", "name", "email"],
  include: [
    {
      model: EmployeeProfile,
      as: "employeeProfile",
      attributes: ["designation", "department", "employeeCode"],
      required: false,
    },
  ],
};

const clientInclude = {
  model: Client,
  as: "client",
  attributes: ["id", "company_name", "industry", "city", "state"],
};

// ─── helpers ──────────────────────────────────────────────────────────────────

function calcMargin(billingRate, payRate) {
  if (!billingRate || !payRate || billingRate <= 0) return 0;
  return parseFloat((((billingRate - payRate) / billingRate) * 100).toFixed(2));
}

// ─── CREATE ───────────────────────────────────────────────────────────────────

export const createDeployment = async (req, res) => {
  try {
    const {
      employee_id,
      client_id,
      client_location,
      start_date,
      end_date,
      billing_type,
      employee_pay_rate,
      client_billing_rate,
      overtime_rate,
      notes,
    } = req.body;

    if (!employee_id || !client_id || !client_location || !start_date || !billing_type || !employee_pay_rate || !client_billing_rate) {
      return res.status(400).json({
        success: false,
        message: "employee_id, client_id, client_location, start_date, billing_type, employee_pay_rate and client_billing_rate are required.",
      });
    }

    // Check employee is not already actively deployed
    const activeDeployment = await Deployment.findOne({
      where: { employeeId: employee_id, status: "Active" },
    });
    if (activeDeployment) {
      return res.status(409).json({
        success: false,
        message: "This employee already has an active deployment. End the current deployment first.",
      });
    }

    const profitMargin = calcMargin(parseFloat(client_billing_rate), parseFloat(employee_pay_rate));

    const deployment = await Deployment.create({
      employeeId: employee_id,
      clientId: client_id,
      clientLocation: client_location,
      startDate: start_date,
      endDate: end_date || null,
      billingType: billing_type,
      employeePayRate: employee_pay_rate,
      clientBillingRate: client_billing_rate,
      overtimeRate: overtime_rate || 0,
      profitMargin,
      notes: notes || null,
      status: "Active",
    });

    const full = await Deployment.findByPk(deployment.id, {
      include: [employeeInclude, clientInclude],
    });

    return res.status(201).json({ success: true, message: "Deployment created.", data: full });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to create deployment.", error: error.message });
  }
};

// ─── GET ALL (with filters + summary stats) ───────────────────────────────────

export const getAllDeployments = async (req, res) => {
  try {
    const { status, client_id, search } = req.query;

    const where = {};
    if (status && status !== "All Status") where.status = status;
    if (client_id && client_id !== "All Clients") where.clientId = client_id;

    const userWhere = {};
    if (search) userWhere.name = { [Op.like]: `%${search}%` };

    const clientWhere = {};
    if (search && !client_id) {
      clientWhere.company_name = { [Op.like]: `%${search}%` };
    }

    const deployments = await Deployment.findAll({
      where,
      include: [
        {
          ...employeeInclude,
          where: Object.keys(userWhere).length ? userWhere : undefined,
          required: false,
        },
        clientInclude,
      ],
      order: [["createdAt", "DESC"]],
    });

    // ── filter by search across employee name OR client name ──
    const filtered = search
      ? deployments.filter(
          (d) =>
            d.employee?.name?.toLowerCase().includes(search.toLowerCase()) ||
            d.client?.company_name?.toLowerCase().includes(search.toLowerCase())
        )
      : deployments;

    // ── summary stats ──
    const active = filtered.filter((d) => d.status === "Active");
    const monthlyBilling = active.reduce((sum, d) => sum + parseFloat(d.clientBillingRate || 0), 0);
    const monthlyPayroll = active.reduce((sum, d) => sum + parseFloat(d.employeePayRate || 0), 0);
    const avgProfitMargin =
      active.length > 0
        ? active.reduce((sum, d) => sum + parseFloat(d.profitMargin || 0), 0) / active.length
        : 0;

    return res.status(200).json({
      success: true,
      summary: {
        activeDeployments: active.length,
        monthlyBilling: parseFloat(monthlyBilling.toFixed(2)),
        monthlyPayroll: parseFloat(monthlyPayroll.toFixed(2)),
        avgProfitMargin: parseFloat(avgProfitMargin.toFixed(1)),
      },
      data: filtered,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to retrieve deployments.", error: error.message });
  }
};

// ─── GET BY ID ────────────────────────────────────────────────────────────────

export const getDeploymentById = async (req, res) => {
  try {
    const deployment = await Deployment.findByPk(req.params.id, {
      include: [employeeInclude, clientInclude],
    });
    if (!deployment) return res.status(404).json({ success: false, message: "Deployment not found." });
    return res.status(200).json({ success: true, data: deployment });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to retrieve deployment.", error: error.message });
  }
};

// ─── GET DEPLOYMENTS BY EMPLOYEE ─────────────────────────────────────────────

export const getDeploymentsByEmployee = async (req, res) => {
  try {
    const deployments = await Deployment.findAll({
      where: { employeeId: req.params.employeeId },
      include: [clientInclude],
      order: [["startDate", "DESC"]],
    });
    return res.status(200).json({ success: true, data: deployments });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to retrieve deployments.", error: error.message });
  }
};

// ─── GET DEPLOYMENTS BY CLIENT ────────────────────────────────────────────────

export const getDeploymentsByClient = async (req, res) => {
  try {
    const deployments = await Deployment.findAll({
      where: { clientId: req.params.clientId },
      include: [employeeInclude],
      order: [["startDate", "DESC"]],
    });
    return res.status(200).json({ success: true, data: deployments });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to retrieve deployments.", error: error.message });
  }
};

// ─── UPDATE ───────────────────────────────────────────────────────────────────

export const updateDeployment = async (req, res) => {
  try {
    const deployment = await Deployment.findByPk(req.params.id);
    if (!deployment) return res.status(404).json({ success: false, message: "Deployment not found." });

    const {
      client_location,
      start_date,
      end_date,
      billing_type,
      employee_pay_rate,
      client_billing_rate,
      overtime_rate,
      status,
      notes,
    } = req.body;

    const newBilling = client_billing_rate !== undefined ? parseFloat(client_billing_rate) : parseFloat(deployment.clientBillingRate);
    const newPay = employee_pay_rate !== undefined ? parseFloat(employee_pay_rate) : parseFloat(deployment.employeePayRate);
    const profitMargin = calcMargin(newBilling, newPay);

    await deployment.update({
      clientLocation: client_location ?? deployment.clientLocation,
      startDate: start_date ?? deployment.startDate,
      endDate: end_date !== undefined ? end_date : deployment.endDate,
      billingType: billing_type ?? deployment.billingType,
      employeePayRate: newPay,
      clientBillingRate: newBilling,
      overtimeRate: overtime_rate !== undefined ? overtime_rate : deployment.overtimeRate,
      profitMargin,
      status: status ?? deployment.status,
      notes: notes !== undefined ? notes : deployment.notes,
    });

    const updated = await Deployment.findByPk(deployment.id, {
      include: [employeeInclude, clientInclude],
    });

    return res.status(200).json({ success: true, message: "Deployment updated.", data: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update deployment.", error: error.message });
  }
};

// ─── END DEPLOYMENT (set status to Completed + endDate) ──────────────────────

export const endDeployment = async (req, res) => {
  try {
    const deployment = await Deployment.findByPk(req.params.id);
    if (!deployment) return res.status(404).json({ success: false, message: "Deployment not found." });
    if (deployment.status !== "Active") {
      return res.status(400).json({ success: false, message: "Only active deployments can be ended." });
    }
    const endDate = req.body.end_date || new Date().toISOString().split("T")[0];
    await deployment.update({ status: "Completed", endDate });
    return res.status(200).json({ success: true, message: "Deployment ended.", data: deployment });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to end deployment.", error: error.message });
  }
};

// ─── DELETE ───────────────────────────────────────────────────────────────────

export const deleteDeployment = async (req, res) => {
  try {
    const deployment = await Deployment.findByPk(req.params.id);
    if (!deployment) return res.status(404).json({ success: false, message: "Deployment not found." });
    await deployment.destroy();
    return res.status(200).json({ success: true, message: "Deployment deleted." });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to delete deployment.", error: error.message });
  }
};
