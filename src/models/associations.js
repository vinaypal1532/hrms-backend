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

export {
  User,
  Role,
  UserRole,
  Module,
  Permission,
  RolePermission,
  Client,
  Candidate,
  PerformanceReview,
  SystemSetting,
  EmployeeProfile,
};
