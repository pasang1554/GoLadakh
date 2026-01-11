import express from "express";
import {
  createBusiness,
  getApprovedBusinesses,
  getMyBusinesses,
  approveBusiness,
  getAllBusinesses,
  getBusinessStats,
  updateBusiness,
  getBusinessById
} from "../controllers/businessController.js";

import { protect } from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";

const router = express.Router();

// Public
router.get("/", getApprovedBusinesses);
// router.get("/:id", getBusinessById); // Moved to bottom

// Business Owner
router.post("/", protect, authorize("business"), createBusiness);
router.get("/my", protect, authorize("business"), getMyBusinesses);
router.get("/stats", protect, authorize("business"), getBusinessStats);
router.put("/:id", protect, authorize("business"), updateBusiness);

// Admin
router.put(
  "/approve/:id",
  protect,
  authorize("admin"),
  approveBusiness
);

router.get("/all", protect, authorize("admin"), getAllBusinesses);

// Generic ID routes must be last
router.get("/:id", getBusinessById);

export default router;


