import { Sequelize } from "sequelize";
import { config } from "dotenv";

config();

const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        dialect: process.env.DB_DIALECT,
        port: process.env.DB_PORT || 3306,
    }
);

export const connectDB = async () => {
    try {
        await sequelize.authenticate();

        console.log("MySQL Connected (Sequelize)");

        // Do NOT use alter:true
        await sequelize.sync();

        console.log("All models synced successfully");

    } catch (error) {
        console.error("DB Error:", error);
        process.exit(1);
    }
};

export { sequelize };