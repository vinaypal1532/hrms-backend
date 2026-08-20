import { SystemSetting } from "../models/SystemSetting.js";

// ======================================================
// Convert DB string value to correct JavaScript type
// ======================================================

const parseValue = (value, type) => {
  if (value === null || value === undefined) {
    return null;
  }

  switch (type) {
    case "integer":
      return parseInt(value, 10);

    case "number":
      return Number(value);

    case "boolean":
      return value === true || value === "true";

    case "json":
      try {
        return JSON.parse(value);
      } catch {
        return null;
      }

    case "time":
    case "string":
    default:
      return value;
  }
};

// ======================================================
// Format setting for API response
// ======================================================

const formatSetting = (setting) => {
  const data = setting.toJSON();

  return {
    id: data.id,
    key: data.setting_key,
    value: parseValue(data.setting_value, data.setting_type),
    type: data.setting_type,
    category: data.category,
    label: data.label,
    description: data.description,
    isEditable: data.is_editable,
    isActive: data.is_active,
    sortOrder: data.sort_order,
  };
};

// ======================================================
// GET ALL SETTINGS
// GET /api/settings
// ======================================================

export const getAllSettings = async (req, res) => {
  try {
    const settings = await SystemSetting.findAll({
      where: {
        is_active: true,
      },
      order: [
        ["category", "ASC"],
        ["sort_order", "ASC"],
        ["id", "ASC"],
      ],
    });

    return res.status(200).json({
      success: true,
      data: settings.map(formatSetting),
    });
  } catch (error) {
    console.error("Get settings error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve system settings",
    });
  }
};

// ======================================================
// GET SETTINGS BY CATEGORY
// GET /api/settings?category=company
// ======================================================

export const getSettingsByCategory = async (req, res) => {
  try {
    const { category } = req.query;

    if (!category) {
      return res.status(400).json({
        success: false,
        message: "Category is required",
      });
    }

    const settings = await SystemSetting.findAll({
      where: {
        category,
        is_active: true,
      },
      order: [
        ["sort_order", "ASC"],
        ["id", "ASC"],
      ],
    });

    return res.status(200).json({
      success: true,
      category,
      data: settings.map(formatSetting),
    });
  } catch (error) {
    console.error("Get category settings error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve settings",
    });
  }
};

// ======================================================
// UPDATE SETTINGS
// PUT /api/settings
// ======================================================

export const updateSettings = async (req, res) => {
  const transaction = await SystemSetting.sequelize.transaction();

  try {
    const updates = req.body;

    if (!updates || typeof updates !== "object") {
      await transaction.rollback();

      return res.status(400).json({
        success: false,
        message: "Settings object is required",
      });
    }

    const keys = Object.keys(updates);

    if (keys.length === 0) {
      await transaction.rollback();

      return res.status(400).json({
        success: false,
        message: "No settings provided for update",
      });
    }

    const settings = await SystemSetting.findAll({
      where: {
        setting_key: keys,
        is_active: true,
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    const foundKeys = new Set(settings.map((setting) => setting.setting_key));

    const invalidKeys = keys.filter((key) => !foundKeys.has(key));

    if (invalidKeys.length > 0) {
      await transaction.rollback();

      return res.status(400).json({
        success: false,
        message: "Invalid setting keys",
        invalidKeys,
      });
    }

    for (const setting of settings) {
      if (!setting.is_editable) {
        await transaction.rollback();

        return res.status(403).json({
          success: false,
          message: `Setting '${setting.setting_key}' cannot be modified`,
        });
      }

      const value = updates[setting.setting_key];

      // ------------------------------------------
      // Validate value according to setting type
      // ------------------------------------------

      switch (setting.setting_type) {
        case "integer": {
          const parsed = Number(value);

          if (!Number.isInteger(parsed) || parsed < 0) {
            await transaction.rollback();

            return res.status(400).json({
              success: false,
              message: `${setting.setting_key} must be a valid integer`,
            });
          }

          setting.setting_value = String(parsed);
          break;
        }

        case "number": {
          const parsed = Number(value);

          if (!Number.isFinite(parsed)) {
            await transaction.rollback();

            return res.status(400).json({
              success: false,
              message: `${setting.setting_key} must be a valid number`,
            });
          }

          setting.setting_value = String(parsed);
          break;
        }

        case "boolean": {
          if (
            typeof value !== "boolean" &&
            value !== "true" &&
            value !== "false"
          ) {
            await transaction.rollback();

            return res.status(400).json({
              success: false,
              message: `${setting.setting_key} must be boolean`,
            });
          }

          setting.setting_value = String(value);
          break;
        }

        case "time": {
          const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

          if (typeof value !== "string" || !timeRegex.test(value)) {
            await transaction.rollback();

            return res.status(400).json({
              success: false,
              message: `${setting.setting_key} must be HH:mm format`,
            });
          }

          setting.setting_value = value;
          break;
        }

        case "json": {
          try {
            JSON.stringify(value);
            setting.setting_value = JSON.stringify(value);
          } catch {
            await transaction.rollback();

            return res.status(400).json({
              success: false,
              message: `${setting.setting_key} must contain valid JSON`,
            });
          }

          break;
        }

        case "string":
        default:
          setting.setting_value = String(value ?? "");
      }

      await setting.save({ transaction });
    }

    await transaction.commit();

    return res.status(200).json({
      success: true,
      message: "System settings updated successfully",
    });
  } catch (error) {
    await transaction.rollback();

    console.error("Update settings error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update system settings",
    });
  }
};

// ======================================================
// GET SETTINGS GROUPED BY CATEGORY
// GET /api/settings/grouped
// Returns: { company: {...}, attendance: {...}, ... }
// ======================================================

export const getSettingsGrouped = async (req, res) => {
  try {
    const settings = await SystemSetting.findAll({
      where: { is_active: true },
      order: [["category", "ASC"], ["sort_order", "ASC"]],
    });

    const grouped = {};
    for (const s of settings) {
      const fmt = formatSetting(s);
      if (!grouped[fmt.category]) grouped[fmt.category] = {};
      grouped[fmt.category][fmt.key] = fmt;
    }

    return res.status(200).json({ success: true, data: grouped });
  } catch (error) {
    console.error("Get grouped settings error:", error);
    return res.status(500).json({ success: false, message: "Failed to retrieve settings" });
  }
};

// ======================================================
// SEED / INITIALIZE DEFAULT SETTINGS
// POST /api/settings/seed  (admin only)
// Safe to call multiple times — uses upsert
// ======================================================

const DEFAULT_SETTINGS = [
  // ── Company ──
  { setting_key: "company_name", setting_value: "HRMS Corporation", setting_type: "string", category: "company", label: "Company Name", description: "Legal name of the company", is_editable: true, is_active: true, sort_order: 1 },
  { setting_key: "company_email", setting_value: "admin@hrms.com", setting_type: "string", category: "company", label: "Company Email", description: "Primary contact email", is_editable: true, is_active: true, sort_order: 2 },
  { setting_key: "company_phone", setting_value: "+1234567890", setting_type: "string", category: "company", label: "Company Phone", description: "Primary contact phone number", is_editable: true, is_active: true, sort_order: 3 },
  { setting_key: "company_address", setting_value: "123 Business St, City, State 12345", setting_type: "string", category: "company", label: "Company Address", description: "Registered office address", is_editable: true, is_active: true, sort_order: 4 },
  // ── Attendance ──
  { setting_key: "attendance_work_start_time", setting_value: "09:00", setting_type: "time", category: "attendance", label: "Start Time", description: "Official working hours start time (HH:mm)", is_editable: true, is_active: true, sort_order: 1 },
  { setting_key: "attendance_work_end_time", setting_value: "18:00", setting_type: "time", category: "attendance", label: "End Time", description: "Official working hours end time (HH:mm)", is_editable: true, is_active: true, sort_order: 2 },
  { setting_key: "leave_sick_days_per_year", setting_value: "10", setting_type: "integer", category: "attendance", label: "Sick Leave (days/year)", description: "Sick leave days per year", is_editable: true, is_active: true, sort_order: 3 },
  { setting_key: "leave_casual_days_per_year", setting_value: "15", setting_type: "integer", category: "attendance", label: "Casual Leave (days/year)", description: "Casual leave days per year", is_editable: true, is_active: true, sort_order: 4 },
  { setting_key: "leave_earned_days_per_year", setting_value: "20", setting_type: "integer", category: "attendance", label: "Earned Leave (days/year)", description: "Earned leave days per year", is_editable: true, is_active: true, sort_order: 5 },
  // ── Notifications ──
  { setting_key: "notification_email_enabled", setting_value: "true", setting_type: "boolean", category: "notification", label: "Email Notifications", description: "Receive notifications via email", is_editable: true, is_active: true, sort_order: 1 },
  { setting_key: "notification_sms_enabled", setting_value: "false", setting_type: "boolean", category: "notification", label: "SMS Notifications", description: "Receive notifications via SMS", is_editable: true, is_active: true, sort_order: 2 },
  { setting_key: "notification_leave_approval_alerts", setting_value: "true", setting_type: "boolean", category: "notification", label: "Leave Approval Alerts", description: "Get notified when leave requests need approval", is_editable: true, is_active: true, sort_order: 3 },
  { setting_key: "notification_attendance_reminders", setting_value: "true", setting_type: "boolean", category: "notification", label: "Attendance Reminders", description: "Daily attendance check-in reminders", is_editable: true, is_active: true, sort_order: 4 },
  { setting_key: "notification_payroll_processed", setting_value: "true", setting_type: "boolean", category: "notification", label: "Payroll Processed", description: "Notify when payroll is processed", is_editable: true, is_active: true, sort_order: 5 },
  // ── Payroll ──
  { setting_key: "payroll_pf_contribution_rate", setting_value: "12", setting_type: "number", category: "payroll", label: "PF Contribution Rate (%)", description: "Both employer and employee PF contribution rate", is_editable: true, is_active: true, sort_order: 1 },
  { setting_key: "payroll_tax_slab_basic", setting_value: "10", setting_type: "number", category: "payroll", label: "Tax Slab - Basic (0-50K) %", description: "Tax rate for 0-50K salary", is_editable: true, is_active: true, sort_order: 2 },
  { setting_key: "payroll_tax_slab_medium", setting_value: "20", setting_type: "number", category: "payroll", label: "Tax Slab - Medium (50K-100K) %", description: "Tax rate for 50K-1L salary", is_editable: true, is_active: true, sort_order: 3 },
  { setting_key: "payroll_tax_slab_high", setting_value: "30", setting_type: "number", category: "payroll", label: "Tax Slab - High (100K+) %", description: "Tax rate for salary above 1L", is_editable: true, is_active: true, sort_order: 4 },
];

export const seedDefaultSettings = async (req, res) => {
  try {
    let inserted = 0;
    let skipped = 0;

    for (const row of DEFAULT_SETTINGS) {
      const [, created] = await SystemSetting.findOrCreate({
        where: { setting_key: row.setting_key },
        defaults: row,
      });
      created ? inserted++ : skipped++;
    }

    return res.status(200).json({
      success: true,
      message: `Settings initialized: ${inserted} inserted, ${skipped} already existed.`,
      inserted,
      skipped,
    });
  } catch (error) {
    console.error("Seed settings error:", error);
    return res.status(500).json({ success: false, message: "Failed to seed settings", error: error.message });
  }
};
