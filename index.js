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
import roleRoutes from "./src/routes/roleRoute.js";
import moduleRoutes from "./src/routes/moduleRoute.js";
import permissionRoutes from "./src/routes/permissionRoute.js";

const app = express();
app.use(cors());
app.use(express.json());

// ─── API Routes ───
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/roles", roleRoutes);
app.use("/api/modules", moduleRoutes);
app.use("/api/permissions", permissionRoutes);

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

// ─── Start server ───
connectDB().then(() => {
    app.listen(process.env.PORT, () => {
        console.log("Server is running on port " + process.env.PORT);
    });
});