import Review from "../models/Review.js";
import Business from "../models/Business.js";

// @desc    Add a review
// @route   POST /api/reviews
// @access  Private (User)
const addReview = async (req, res) => {
    try {
        const { businessId, rating, comment } = req.body;

        // Check if business exists
        const business = await Business.findById(businessId);
        if (!business) {
            return res.status(404).json({ message: "Business not found" });
        }

        // Check if user already reviewed? (Optional logic, skipping for flexibility)

        const review = await Review.create({
            userId: req.user._id,
            businessId,
            rating,
            comment
        });

        res.status(201).json(review);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get reviews for a business
// @route   GET /api/reviews/:businessId
// @access  Public
const getBusinessReviews = async (req, res) => {
    try {
        const reviews = await Review.find({ businessId: req.params.businessId })
            .populate("userId", "name")
            .sort({ createdAt: -1 });
        res.json(reviews);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Reply to a review
// @route   PUT /api/reviews/:id/reply
// @access  Private (Business Owner)
const replyToReview = async (req, res) => {
    try {
        const { reply } = req.body;
        const review = await Review.findById(req.params.id);

        if (!review) {
            return res.status(404).json({ message: "Review not found" });
        }

        // Check ownership
        const business = await Business.findById(review.businessId);
        if (business.ownerId.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: "Not authorized to reply" });
        }

        review.reply = reply;
        await review.save();

        res.json(review);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export { addReview, getBusinessReviews, replyToReview };
