import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/User.js";
import connectDB from "./config/db.js";

import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, ".env") });
connectDB();

import bcrypt from "bcryptjs";

// ... imports

const importData = async () => {
    try {
        await User.deleteMany();

        const hashedPassword = await bcrypt.hash("123", 10);

        const users = [
            {
                name: "Admin User",
                email: "admin@gmail.com",
                password: hashedPassword,
                role: "admin",
            },
            {
                name: "Regular User",
                email: "user@gmail.com",
                password: hashedPassword,
                role: "user",
            },
            {
                name: "Business Owner",
                email: "business@gmail.com",
                password: hashedPassword,
                role: "business",
            },
        ];

        await User.insertMany(users);

        console.log("Data Imported!");
        process.exit();
    } catch (error) {
        console.error(`${error}`);
        process.exit(1);
    }
};

const destroyData = async () => {
    try {
        await User.deleteMany();

        console.log("Data Destroyed!");
        process.exit();
    } catch (error) {
        console.error(`${error}`);
        process.exit(1);
    }
};

if (process.argv[2] === "-d") {
    destroyData();
} else {
    importData();
}
