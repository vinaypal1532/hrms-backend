import { Contract } from "../models/associations.js";
import { Client } from "../models/associations.js";

export const createContract = async (req, res) => {
  try {
    const { client_id, start_date, end_date, renewal_reminder_days, rate_card, terms } = req.body;
    const contract = await Contract.create({ clientId: client_id, startDate: start_date, endDate: end_date, renewalReminderDays: renewal_reminder_days, rateCard: rate_card, terms });
    return res.status(201).json({ success: true, message: "Contract created", data: contract });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to create contract", error: error.message });
  }
};

export const getAllContracts = async (req, res) => {
  try {
    const contracts = await Contract.findAll({ include: [{ model: Client, as: "client" }], order: [["id", "DESC"]] });
    // map to friendly shape
    const rows = contracts.map((c) => ({ id: c.id, contract_number: c.contractNumber, client_name: c.client?.company_name || "", start_date: c.startDate, end_date: c.endDate, renewal_reminder_days: c.renewalReminderDays, status: c.status ? "Active" : "Expired", rate_card: c.rateCard, terms: c.terms }));
    return res.status(200).json({ success: true, data: rows });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to retrieve contracts", error: error.message });
  }
};

export const getContractById = async (req, res) => {
  try {
    const contract = await Contract.findByPk(req.params.id, { include: [{ model: Client, as: "client" }] });
    if (!contract) return res.status(404).json({ success: false, message: "Contract not found" });
    return res.status(200).json({ success: true, data: contract });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to retrieve contract", error: error.message });
  }
};

export const updateContract = async (req, res) => {
  try {
    const contract = await Contract.findByPk(req.params.id);
    if (!contract) return res.status(404).json({ success: false, message: "Contract not found" });
    await contract.update({ clientId: req.body.client_id, startDate: req.body.start_date, endDate: req.body.end_date, renewalReminderDays: req.body.renewal_reminder_days, rateCard: req.body.rate_card, terms: req.body.terms });
    return res.status(200).json({ success: true, message: "Contract updated", data: contract });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update contract", error: error.message });
  }
};

export const deleteContract = async (req, res) => {
  try {
    const contract = await Contract.findByPk(req.params.id);
    if (!contract) return res.status(404).json({ success: false, message: "Contract not found" });
    await contract.destroy();
    return res.status(200).json({ success: true, message: "Contract deleted" });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to delete contract", error: error.message });
  }
};
