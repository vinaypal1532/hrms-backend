/**
 * Seeds all system_settings rows for the 4 UI tabs:
 *   Company | Attendance | Notifications | Payroll
 *
 * Run once:  node src/seeders/seedSystemSettings.js
 */

import dotenv from "dotenv";
dotenv.config();

import { sequelize } from "../config/db.js";
import { SystemSetting } from "../models/SystemSetting.js";

const settings = [
  // ─── COMPANY ─────────────────────────────────────────────────────────────
  {
    setting_key: "company_name",
    setting_value: "HRMS Corporation",
    setting_type: "string",
    category: "company",
    label: "Company Name",
    description: "Legal name of the company",
    is_editable: true,
    is_active: true,
    sort_order: 1,
  },
  {
    setting_key: "company_email",
    setting_value: "admin@hrms.com",
    setting_type: "string",
    category: "company",
    label: "Company Email",
    description: "Primary contact email",
    is_editable: true,
    is_active: true,
    sort_order: 2,
  },
  {
    setting_key: "company_phone",
    setting_value: "+1234567890",
    setting_type: "string",
    category: "company",
    label: "Company Phone",
    description: "Primary contact phone number",
    is_editable: true,
    is_active: true,
    sort_order: 3,
  },
  {
    setting_key: "company_address",
    setting_value: "123 Business St, City, State 12345",
    setting_type: "string",
    category: "company",
    label: "Company Address",
    description: "Registered office address",
    is_editable: true,
    is_active: true,
    sort_order: 4,
  },

  // ─── ATTENDANCE ───────────────────────────────────────────────────────────
  {
    setting_key: "attendance_work_start_time",
    setting_value: "09:00",
    setting_type: "time",
    category: "attendance",
    label: "Start Time",
    description: "Official working hours start time (HH:mm, 24h)",
    is_editable: true,
    is_active: true,
    sort_order: 1,
  },
  {
    setting_key: "attendance_work_end_time",
    setting_value: "18:00",
    setting_type: "time",
    category: "attendance",
    label: "End Time",
    description: "Official working hours end time (HH:mm, 24h)",
    is_editable: true,
    is_active: true,
    sort_order: 2,
  },
  {
    setting_key: "leave_sick_days_per_year",
    setting_value: "10",
    setting_type: "integer",
    category: "attendance",
    label: "Sick Leave (days/year)",
    description: "Number of sick leave days allowed per year",
    is_editable: true,
    is_active: true,
    sort_order: 3,
  },
  {
    setting_key: "leave_casual_days_per_year",
    setting_value: "15",
    setting_type: "integer",
    category: "attendance",
    label: "Casual Leave (days/year)",
    description: "Number of casual leave days allowed per year",
    is_editable: true,
    is_active: true,
    sort_order: 4,
  },
  {
    setting_key: "leave_earned_days_per_year",
    setting_value: "20",
    setting_type: "integer",
    category: "attendance",
    label: "Earned Leave (days/year)",
    description: "Number of earned leave days allowed per year",
    is_editable: true,
    is_active: true,
    sort_order: 5,
  },

  // ─── NOTIFICATIONS ────────────────────────────────────────────────────────
  {
    setting_key: "notification_email_enabled",
    setting_value: "true",
    setting_type: "boolean",
    category: "notification",
    label: "Email Notifications",
    description: "Receive notifications via email",
    is_editable: true,
    is_active: true,
    sort_order: 1,
  },
  {
    setting_key: "notification_sms_enabled",
    setting_value: "false",
    setting_type: "boolean",
    category: "notification",
    label: "SMS Notifications",
    description: "Receive notifications via SMS",
    is_editable: true,
    is_active: true,
    sort_order: 2,
  },
  {
    setting_key: "notification_leave_approval_alerts",
    setting_value: "true",
    setting_type: "boolean",
    category: "notification",
    label: "Leave Approval Alerts",
    description: "Get notified when leave requests need approval",
    is_editable: true,
    is_active: true,
    sort_order: 3,
  },
  {
    setting_key: "notification_attendance_reminders",
    setting_value: "true",
    setting_type: "boolean",
    category: "notification",
    label: "Attendance Reminders",
    description: "Daily attendance check-in reminders",
    is_editable: true,
    is_active: true,
    sort_order: 4,
  },
  {
    setting_key: "notification_payroll_processed",
    setting_value: "true",
    setting_type: "boolean",
    category: "notification",
    label: "Payroll Processed",
    description: "Notify when payroll is processed",
    is_editable: true,
    is_active: true,
    sort_order: 5,
  },

  // ─── PAYROLL ──────────────────────────────────────────────────────────────
  {
    setting_key: "payroll_pf_contribution_rate",
    setting_value: "12",
    setting_type: "number",
    category: "payroll",
    label: "PF Contribution Rate (%)",
    description: "Both employer and employee PF contribution rate",
    is_editable: true,
    is_active: true,
    sort_order: 1,
  },
  {
    setting_key: "payroll_tax_slab_basic",
    setting_value: "10",
    setting_type: "number",
    category: "payroll",
    label: "Tax Slab - Basic (0-50K) %",
    description: "Income tax rate for salary slab 0 to 50,000",
    is_editable: true,
    is_active: true,
    sort_order: 2,
  },
  {
    setting_key: "payroll_tax_slab_medium",
    setting_value: "20",
    setting_type: "number",
    category: "payroll",
    label: "Tax Slab - Medium (50K-100K) %",
    description: "Income tax rate for salary slab 50,000 to 1,00,000",
    is_editable: true,
    is_active: true,
    sort_order: 3,
  },
  {
    setting_key: "payroll_tax_slab_high",
    setting_value: "30",
    setting_type: "number",
    category: "payroll",
    label: "Tax Slab - High (100K+) %",
    description: "Income tax rate for salary above 1,00,000",
    is_editable: true,
    is_active: true,
    sort_order: 4,
  },
];

async function seed() {
  try {
    await sequelize.authenticate();
    console.log("✅ DB connected");

    await SystemSetting.sync();

    let inserted = 0;
    let skipped = 0;

    for (const row of settings) {
      const [, created] = await SystemSetting.findOrCreate({
        where: { setting_key: row.setting_key },
        defaults: row,
      });
      created ? inserted++ : skipped++;
    }

    console.log(`✅ Seeded: ${inserted} inserted, ${skipped} already existed`);
    process.exit(0);
  } catch (err) {
    console.error("❌ Seed failed:", err.message);
    process.exit(1);
  }
}

seed();
