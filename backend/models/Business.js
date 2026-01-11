import mongoose from "mongoose";

const businessSchema = mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User"
    },
    title: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: ["homestay", "guide", "taxi", "hotel", "bike-rental", "adventure"],
      required: true
    },
    location: {
      type: String,
      required: true
    },
    coordinates: {
      lat: Number,
      lng: Number
    },
    price: {
      type: Number,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    images: [String],
    contactInfo: {
      phone: String,
      email: String,
      website: String
    },
    amenities: [String],
    packages: [
      {
        name: String,
        price: Number,
        capacity: Number,
        description: String
      }
    ],
    policy: {
      cancellation: String,
      pricing: String
    },
    settings: {
      isOpen: {
        type: Boolean,
        default: true
      },
      notifications: {
        type: Boolean,
        default: true
      }
    },
    stats: {
      views: { type: Number, default: 0 },
      totalBookings: { type: Number, default: 0 }
    },
    approved: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

const Business = mongoose.model("Business", businessSchema);
export default Business;
