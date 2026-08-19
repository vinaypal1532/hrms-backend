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
