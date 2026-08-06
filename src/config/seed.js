import dotenv from "dotenv";
dotenv.config();
import bcrypt from "bcrypt";
import { sequelize } from "./db.js";
import { User, Role, UserRole, Module, Permission, RolePermission } from "../models/associations.js";

/**
 * Default HRMS Modules
 */
const DEFAULT_MODULES = [
    { name: "Employees", slug: "employees" },
    { name: "Attendance", slug: "attendance" },
    { name: "Leave", slug: "leave" },
    { name: "Payroll", slug: "payroll" },
    { name: "Hiring", slug: "hiring" },
    { name: "Performance", slug: "performance" },
    { name: "Reports", slug: "reports" },
    { name: "Department", slug: "department" },
    { name: "Settings", slug: "settings" },
    { name: "Client", slug: "client" },
];

/**
 * CRUD actions for each module
 */
const ACTIONS = ["create", "read", "update", "delete"];

/**
 * Default roles with descriptions
 */
const DEFAULT_ROLES = [
    { name: "Super Admin", description: "Full access to all modules and features" },
    { name: "Admin", description: "System administration excluding core security/settings" },
    { name: "HR Manager", description: "Access to HR-related modules like employees, attendance, leave, payroll" },
    { name: "Manager", description: "Access to team management features like attendance, leave, performance" },
    { name: "Hiring Manager", description: "Access to hiring and applicant tracking" },
    { name: "Staff", description: "Basic access to own profile, attendance, and leave" },
    { name: "Employee", description: "Basic access to own profile, attendance, and leave" },
];

/**
 * Permission mapping per role (which modules each role gets access to)
 * Super Admin gets ALL permissions automatically via middleware bypass
 */
const ROLE_PERMISSIONS = {
    "Admin": {
        employees: ["create", "read", "update", "delete"],
        attendance: ["create", "read", "update", "delete"],
        leave: ["create", "read", "update", "delete"],
        payroll: ["create", "read", "update", "delete"],
        hiring: ["create", "read", "update", "delete"],
        performance: ["create", "read", "update", "delete"],
        reports: ["create", "read", "update", "delete"],
        department: ["create", "read", "update", "delete"],
        client: ["create", "read", "update", "delete"],
        // Exclude settings for regular Admin
    },
    "HR Manager": {
        employees: ["create", "read", "update", "delete"],
        attendance: ["create", "read", "update", "delete"],
        leave: ["create", "read", "update", "delete"],
        payroll: ["create", "read", "update", "delete"],
        hiring: ["create", "read", "update", "delete"],
        performance: ["create", "read", "update"],
        reports: ["read"],
        department: ["create", "read", "update", "delete"],
        client: ["create", "read", "update", "delete"],
        settings: ["read"],
    },
    "Manager": {
        employees: ["read"],
        attendance: ["read", "update"],
        leave: ["read", "update"],
        performance: ["create", "read", "update"],
        reports: ["read"],
        department: ["read"],
        client: ["read"],
    },
    "Hiring Manager": {
        hiring: ["create", "read", "update", "delete"],
        employees: ["read"],
        department: ["read"],
        reports: ["read"],
    },
    "Staff": {
        employees: ["read"],
        attendance: ["read"],
        leave: ["create", "read"],
        performance: ["read"],
    },
    "Employee": {
        employees: ["read"],
        attendance: ["read"],
        leave: ["create", "read"],
        performance: ["read"],
    },
};

async function seed() {
    try {
        console.log("🌱 Starting database seed...\n");

        // Sync all models
        await sequelize.sync({ alter: true });
        console.log("✅ Database synced\n");

        // ── 1. Seed Modules ──
        console.log("📦 Seeding modules...");
        const moduleMap = {};
        for (const mod of DEFAULT_MODULES) {
            const [module] = await Module.findOrCreate({
                where: { slug: mod.slug },
                defaults: mod,
            });
            moduleMap[mod.slug] = module;
            console.log(`   ✓ ${mod.name}`);
        }

        // ── 2. Seed Permissions (4 CRUD per module) ──
        console.log("\n🔑 Seeding permissions...");
        const permissionMap = {};
        for (const mod of DEFAULT_MODULES) {
            for (const action of ACTIONS) {
                const key = `${mod.slug}:${action}`;
                const [permission] = await Permission.findOrCreate({
                    where: {
                        moduleId: moduleMap[mod.slug].id,
                        action,
                    },
                    defaults: {
                        moduleId: moduleMap[mod.slug].id,
                        action,
                    },
                });
                permissionMap[key] = permission;
            }
            console.log(`   ✓ ${mod.name}: ${ACTIONS.join(", ")}`);
        }

        // ── 3. Seed Roles ──
        console.log("\n👤 Seeding roles...");
        const roleMap = {};
        for (const role of DEFAULT_ROLES) {
            const [createdRole] = await Role.findOrCreate({
                where: { name: role.name },
                defaults: role,
            });
            roleMap[role.name] = createdRole;
            console.log(`   ✓ ${role.name}`);
        }

        // ── 4. Assign Permissions to Roles ──
        console.log("\n🔗 Assigning permissions to roles...");
        for (const [roleName, modules] of Object.entries(ROLE_PERMISSIONS)) {
            const role = roleMap[roleName];
            if (!role) continue;

            for (const [moduleSlug, actions] of Object.entries(modules)) {
                for (const action of actions) {
                    const permKey = `${moduleSlug}:${action}`;
                    const permission = permissionMap[permKey];
                    if (permission) {
                        await RolePermission.findOrCreate({
                            where: {
                                roleId: role.id,
                                permissionId: permission.id,
                            },
                            defaults: {
                                roleId: role.id,
                                permissionId: permission.id,
                            },
                        });
                    }
                }
            }
            console.log(`   ✓ ${roleName}`);
        }

        // ── 5. Seed Super Admin user ──
        console.log("\n👑 Creating Super Admin user...");
        const adminEmail = "admin@hrms.com";
        let adminUser = await User.findOne({ where: { email: adminEmail } });

        if (!adminUser) {
            const hashedPassword = await bcrypt.hash("admin123", 10);
            adminUser = await User.create({
                name: "Super Admin",
                email: adminEmail,
                password: hashedPassword,
                isActive: true,
            });
            console.log(`   ✓ Created admin user: ${adminEmail} / admin123`);
        } else {
            console.log(`   ⏭ Admin user already exists: ${adminEmail}`);
        }

        // Assign Super Admin role
        await UserRole.findOrCreate({
            where: {
                userId: adminUser.id,
                roleId: roleMap["Super Admin"].id,
            },
            defaults: {
                userId: adminUser.id,
                roleId: roleMap["Super Admin"].id,
            },
        });
        console.log("   ✓ Super Admin role assigned");

        console.log("\n🎉 Seed completed successfully!");
        console.log("\n─────────────────────────────────────");
        console.log("  Login Credentials:");
        console.log(`  Email:    ${adminEmail}`);
        console.log("  Password: admin123");
        console.log("─────────────────────────────────────\n");

        process.exit(0);
    } catch (error) {
        console.error("❌ Seed failed:", error);
        process.exit(1);
    }
}

seed();
