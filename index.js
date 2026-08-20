import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cors from "cors";
import { connectDB } from "./src/config/db.js";

// Import associations (sets up all model relationships)
import "./src/models/associations.js";

// Import routes
import authRoutes from "./src/routes/authRoute.js";
import userRoutes from "./src/routes/userRoute.js";
import clientRoutes from "./src/routes/clientRoute.js";
import roleRoutes from "./src/routes/roleRoute.js";
import permissionRoutes from "./src/routes/permissionRoute.js";
import dashboardRoutes from "./src/routes/dashboardRoute.js";
import systemSettingRoutes from "./src/routes/systemSettingRoutes.js";
import contractRoutes from "./src/routes/contractRoute.js";
import attendanceRoutes from "./src/routes/attendanceRoute.js";
import leaveRoutes from "./src/routes/leaveRoute.js";
import meetingRoutes from "./src/routes/meetingRoute.js";
import timesheetRoutes from "./src/routes/timesheetRoute.js";
import deploymentRoutes from "./src/routes/deploymentRoute.js";


const app = express();
app.use(cors());
app.use(express.json());

// ─── API Routes ───
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/clients", clientRoutes);
app.use("/api/contracts", contractRoutes);
app.use("/api/roles", roleRoutes);
app.use("/api/permissions", permissionRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/settings", systemSettingRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/leaves", leaveRoutes);
app.use("/api/meetings", meetingRoutes);
app.use("/api/timesheets", timesheetRoutes);
app.use("/api/deployments", deploymentRoutes);

// ─── Health check ───
app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "HRMS API is running" });
});

// ─── Global error handler ───
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({
    success: false,
    message: "Internal server error",
    error: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

const PORT = process.env.PORT || 5000;

// ─── Start server ───
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log("Server is running on port " + PORT);
    });
  })
  .catch((error) => {
    console.error("Failed to connect to DB, server not started:", error);
  });
