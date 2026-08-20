import { User } from "./userModel.js";
import { Role } from "./roleModel.js";
import { UserRole } from "./userRoleModel.js";
import { Module } from "./moduleModel.js";
import { Permission } from "./permissionModel.js";
import { RolePermission } from "./rolePermissionModel.js";
import { SystemSetting } from "./SystemSetting.js";
import { EmployeeProfile } from "./employeeProfileModel.js";
import { Contract } from "./contractModel.js";
import { Client } from "./clientModel.js";
import { Candidate } from "./candidateModel.js";
import { Attendance } from "./attendanceModel.js";
import { Leave } from "./leaveModel.js";
import { Meeting } from "./meetingModel.js";
import { MeetingAttendee } from "./meetingAttendeeModel.js";
import { Timesheet } from "./timesheetModel.js";
import { Deployment } from "./deploymentModel.js";

import { PerformanceReview } from "./performanceReviewModel.js";

// ─── User ↔ Role (many-to-many via UserRole) ───
User.belongsToMany(Role, {
  through: UserRole,
  foreignKey: "userId",
  otherKey: "roleId",
  as: "roles",
});

Role.belongsToMany(User, {
  through: UserRole,
  foreignKey: "roleId",
  otherKey: "userId",
  as: "users",
});

// ─── UserRole direct associations ───
User.hasMany(UserRole, { foreignKey: "userId", as: "userRoles" });
UserRole.belongsTo(User, { foreignKey: "userId", as: "user" });

Role.hasMany(UserRole, { foreignKey: "roleId", as: "roleUsers" });
UserRole.belongsTo(Role, { foreignKey: "roleId", as: "role" });

// ─── Module → Permission (one-to-many) ───
Module.hasMany(Permission, { foreignKey: "moduleId", as: "permissions" });
Permission.belongsTo(Module, { foreignKey: "moduleId", as: "module" });

// ─── Role ↔ Permission (many-to-many via RolePermission) ───
Role.belongsToMany(Permission, {
  through: RolePermission,
  foreignKey: "roleId",
  otherKey: "permissionId",
  as: "permissions",
});

Permission.belongsToMany(Role, {
  through: RolePermission,
  foreignKey: "permissionId",
  otherKey: "roleId",
  as: "roles",
});

// ─── RolePermission direct associations ───
Role.hasMany(RolePermission, { foreignKey: "roleId", as: "rolePermissions" });
RolePermission.belongsTo(Role, { foreignKey: "roleId", as: "role" });

Permission.hasMany(RolePermission, {
  foreignKey: "permissionId",
  as: "permissionRoles",
});
RolePermission.belongsTo(Permission, {
  foreignKey: "permissionId",
  as: "permission",
});

// ─── Performance Review Associations ───
User.hasMany(PerformanceReview, {
  foreignKey: "employee_id",
  as: "performanceReviews",
});
PerformanceReview.belongsTo(User, {
  foreignKey: "employee_id",
  as: "employee",
});

//-- ─── EmployeeProfile Associations ───
User.hasOne(EmployeeProfile, {
    foreignKey: "userId",
    as: "employeeProfile",
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
});

EmployeeProfile.belongsTo(User, {
    foreignKey: "userId",
    as: "user",
});

// -- Contracts
Client.hasMany(Contract, { foreignKey: "clientId", as: "contracts" });
Contract.belongsTo(Client, { foreignKey: "clientId", as: "client" });

// -- Attendance
User.hasMany(Attendance, { foreignKey: "employeeId", as: "attendances" });
Attendance.belongsTo(User, { foreignKey: "employeeId", as: "employee" });

// -- Leaves
User.hasMany(Leave, { foreignKey: "employeeId", as: "leaves" });
Leave.belongsTo(User, { foreignKey: "employeeId", as: "employee" });
User.hasMany(Leave, { foreignKey: "approvedById", as: "approvedLeaves" });
Leave.belongsTo(User, { foreignKey: "approvedById", as: "approver" });

// -- Meetings
User.hasMany(Meeting, { foreignKey: "organizerId", as: "organizedMeetings" });
Meeting.belongsTo(User, { foreignKey: "organizerId", as: "organizer" });
Meeting.belongsToMany(User, { through: MeetingAttendee, foreignKey: "meetingId", otherKey: "userId", as: "attendees" });
User.belongsToMany(Meeting, { through: MeetingAttendee, foreignKey: "userId", otherKey: "meetingId", as: "meetings" });

// -- Timesheets
User.hasMany(Timesheet, { foreignKey: "employeeId", as: "timesheets" });
Timesheet.belongsTo(User, { foreignKey: "employeeId", as: "employee" });
User.hasMany(Timesheet, { foreignKey: "reviewedById", as: "reviewedTimesheets" });
Timesheet.belongsTo(User, { foreignKey: "reviewedById", as: "reviewer" });

// -- Deployments
User.hasMany(Deployment, { foreignKey: "employeeId", as: "deployments" });
Deployment.belongsTo(User, { foreignKey: "employeeId", as: "employee" });
Client.hasMany(Deployment, { foreignKey: "clientId", as: "deployments" });
Deployment.belongsTo(Client, { foreignKey: "clientId", as: "client" });

export {
  User,
  Role,
  UserRole,
  Module,
  Permission,
  RolePermission,
  Client,
  Contract,
  Candidate,
  Attendance,
  Leave,
  Meeting,
  MeetingAttendee,
  Timesheet,
  Deployment,
  PerformanceReview,
  SystemSetting,
  EmployeeProfile,
};
