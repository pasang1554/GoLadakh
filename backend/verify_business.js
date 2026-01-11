import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/User.js";
import connectDB from "./config/db.js";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, ".env") });
connectDB();

const checkLogin = async () => {
    try {
        const usersToCheck = [
            { email: "admin@gmail.com", password: "123456" },
            { email: "business@gmail.com", password: "123456" }
        ];

        for (const cred of usersToCheck) {
            console.log(`\n--- Checking ${cred.email} ---`);
            const user = await User.findOne({ email: cred.email }).select("+password");

            if (!user) {
                console.log("User not found!");
                continue;
            }

            console.log(`User found: ${user._id}`);
            console.log(`Stored Hash: ${user.password}`);

            const isMatch = await user.matchPassword(cred.password);
            console.log(`Password Match: ${isMatch}`);

            // Debug: manually hash and compare?
            // console.log("New Hash of 123456:", await bcrypt.hash("123456", 10)); 
            // Need bcrypt import for that, skipping for now.
        }
        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

setTimeout(checkLogin, 2000);
