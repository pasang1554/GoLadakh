import express from "express";
import {
    getAllUsers,
    deleteUser,
    getDashboardStats,
    updateUserProfile,
} from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";

const router = express.Router();

router.route("/").get(protect, authorize("admin"), getAllUsers);
router.route("/stats").get(protect, authorize("admin"), getDashboardStats);
router.route("/profile").put(protect, updateUserProfile);
router
    .route("/:id")
    .delete(protect, authorize("admin"), deleteUser);

export default router;
