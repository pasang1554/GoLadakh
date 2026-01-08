import express from "express";
import {
  createBusiness,
  getApprovedBusinesses,
  getMyBusinesses,
  approveBusiness
} from "../controllers/businessController.js";

import { protect } from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";

const router = express.Router();

// Public
router.get("/", getApprovedBusinesses);

// Business Owner
router.post("/", protect, authorize("business"), createBusiness);
router.get("/my", protect, authorize("business"), getMyBusinesses);

// Admin
router.put(
  "/approve/:id",
  protect,
  authorize("admin"),
  approveBusiness
);

export default router;


