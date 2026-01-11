import express from "express";
import {
    addReview,
    getBusinessReviews,
    replyToReview
} from "../controllers/reviewController.js";
import { protect } from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post("/", protect, addReview);
router.get("/:businessId", getBusinessReviews);
router.put("/:id/reply", protect, authorize("business"), replyToReview);

export default router;
