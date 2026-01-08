import express from "express";
import {
  createBooking,
  getMyBookings,
  getBusinessBookings,
  updateBookingStatus
} from "../controllers/bookingController.js";

import { protect } from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";

const router = express.Router();

/**
 * USER ROUTES
 */

// Create booking
router.post("/", protect, authorize("user"), createBooking);

// Get my bookings
router.get("/my", protect, authorize("user"), getMyBookings);

/**
 * BUSINESS OWNER ROUTES
 */

// Get bookings for business owner
router.get(
  "/business",
  protect,
  authorize("business"),
  getBusinessBookings
);

// Update booking status (confirm / cancel)
router.put(
  "/:id",
  protect,
  authorize("business"),
  updateBookingStatus
);

export default router;
