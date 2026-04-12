import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cors from "cors";
import { connectDB } from "./src/config/db.js";

import './src/models/userModel.js'
import './src/models/roleModel.js'
import './src/models/userRoleModel.js'

const app = express();
app.use(cors());
app.use(express.json());

connectDB()

app.listen(process.env.PORT, () => {
    console.log("Server is running on port " + process.env.PORT);
});