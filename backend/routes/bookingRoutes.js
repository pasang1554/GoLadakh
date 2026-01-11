import express from "express";
import {
  createBooking,
  getMyBookings,
  getBusinessBookings,
  updateBookingStatus,
  getAllBookings,
  adminUpdateBooking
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

/**
 * ADMIN ROUTES
 */
router.get("/all", protect, authorize("admin"), getAllBookings);
router.put("/admin/:id", protect, authorize("admin"), adminUpdateBooking);

export default router;
