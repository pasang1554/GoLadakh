import mongoose from "mongoose";

const reviewSchema = mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: "User"
        },
        businessId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: "Business"
        },
        rating: {
            type: Number,
            required: true,
            min: 1,
            max: 5
        },
        comment: {
            type: String,
            required: true
        },
        reply: {
            type: String // Vendor's reply
        }
    },
    {
        timestamps: true
    }
);

const Review = mongoose.model("Review", reviewSchema);
export default Review;
