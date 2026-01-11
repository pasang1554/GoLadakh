import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true
    },
    date: {
      type: Date,
      required: true
    },
    // General Details
    fullName: { type: String, required: true },
    mobile: { type: String, required: true },
    email: { type: String, required: true },
    paymentMethod: {
      type: String,
      enum: ["UPI", "Cash", "PayLater"],
      required: true
    },
    specialNote: { type: String },
    termsAccepted: { type: Boolean, required: true, default: false },
    totalPrice: { type: Number, required: true },

    // Service Specific Fields (Optional based on category)
    checkInDate: { type: Date },
    checkOutDate: { type: Date },
    guests: { type: Number },
    pickupLocation: { type: String },
    dropLocation: { type: String },
    visitTime: { type: String },
    rentalDuration: { type: Number }, // in days or hours
    licenseVerified: { type: Boolean },

    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled"],
      default: "pending"
    }
  },
  {
    timestamps: true
  }
);

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;
