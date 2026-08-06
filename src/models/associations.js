import { User } from "./userModel.js";
import { Role } from "./roleModel.js";
import { UserRole } from "./userRoleModel.js";
import { Module } from "./moduleModel.js";
import { Permission } from "./permissionModel.js";
import { RolePermission } from "./rolePermissionModel.js";
import { Department } from "./department.js";
import { Client } from "./clientModel.js";
import { Candidate } from "./candidateModel.js";
import { Deployment } from "./deployment.js";
import { PerformanceReview } from "./performanceReviewModel.js";

// ─── Department ↔ User ───
Department.hasMany(User, { foreignKey: 'departmentId', as: 'users' });
User.belongsTo(Department, { foreignKey: 'departmentId', as: 'department' });

// ─── User ↔ Role (many-to-many via UserRole) ───
User.belongsToMany(Role, {
    through: UserRole,
    foreignKey: 'userId',
    otherKey: 'roleId',
    as: 'roles'
});

Role.belongsToMany(User, {
    through: UserRole,
    foreignKey: 'roleId',
    otherKey: 'userId',
    as: 'users'
});

// ─── UserRole direct associations ───
User.hasMany(UserRole, { foreignKey: 'userId', as: 'userRoles' });
UserRole.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Role.hasMany(UserRole, { foreignKey: 'roleId', as: 'roleUsers' });
UserRole.belongsTo(Role, { foreignKey: 'roleId', as: 'role' });

// ─── Module → Permission (one-to-many) ───
Module.hasMany(Permission, { foreignKey: 'moduleId', as: 'permissions' });
Permission.belongsTo(Module, { foreignKey: 'moduleId', as: 'module' });

// ─── Role ↔ Permission (many-to-many via RolePermission) ───
Role.belongsToMany(Permission, {
    through: RolePermission,
    foreignKey: 'roleId',
    otherKey: 'permissionId',
    as: 'permissions'
});

Permission.belongsToMany(Role, {
    through: RolePermission,
    foreignKey: 'permissionId',
    otherKey: 'roleId',
    as: 'roles'
});

// ─── RolePermission direct associations ───
Role.hasMany(RolePermission, { foreignKey: 'roleId', as: 'rolePermissions' });
RolePermission.belongsTo(Role, { foreignKey: 'roleId', as: 'role' });

Permission.hasMany(RolePermission, { foreignKey: 'permissionId', as: 'permissionRoles' });
RolePermission.belongsTo(Permission, { foreignKey: 'permissionId', as: 'permission' });

// ─── Deployment Associations ───
User.hasMany(Deployment, { foreignKey: 'employee_id', as: 'deployments' });
Deployment.belongsTo(User, { foreignKey: 'employee_id', as: 'employee' });

Client.hasMany(Deployment, { foreignKey: 'client_id', as: 'deployments' });
Deployment.belongsTo(Client, { foreignKey: 'client_id', as: 'client' });

// ─── Performance Review Associations ───
User.hasMany(PerformanceReview, { foreignKey: 'employee_id', as: 'performanceReviews' });
PerformanceReview.belongsTo(User, { foreignKey: 'employee_id', as: 'employee' });

export { 
    User, 
    Role, 
    UserRole, 
    Module, 
    Permission, 
    RolePermission, 
    Department, 
    Client, 
    Candidate, 
    Deployment, 
    PerformanceReview 
};
