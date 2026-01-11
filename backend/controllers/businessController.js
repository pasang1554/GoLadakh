import Business from "../models/Business.js";

// @desc    Create new business listing
// @route   POST /api/business
// @access  Private (Business)
// @desc    Create new business listing
// @route   POST /api/business
// @access  Private (Business)
const createBusiness = async (req, res) => {
  try {
    const {
      title,
      type,
      location,
      price,
      description,
      images,
      contactInfo,
      amenities,
      packages,
      policy,
      settings,
      coordinates
    } = req.body;

    if (!title || !type || !location || !price || !description) {
      return res.status(400).json({
        message: "All basic fields are required"
      });
    }

    const business = await Business.create({
      ownerId: req.user._id,
      title,
      type,
      location,
      price,
      description,
      images: images || [],
      contactInfo: contactInfo || {},
      amenities: amenities || [],
      packages: packages || [],
      policy: policy || {},
      settings: settings || {},
      coordinates: coordinates || {}
    });

    res.status(201).json(business);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// @desc    Get all approved businesses (Public)
// @route   GET /api/business
// @access  Public
const getApprovedBusinesses = async (req, res) => {
  const businesses = await Business.find({ approved: true }).populate(
    "ownerId",
    "name"
  );

  res.json(businesses);
};

// @desc    Get single business by ID
// @route   GET /api/business/:id
// @access  Public
const getBusinessById = async (req, res) => {
  try {
    const business = await Business.findById(req.params.id).populate(
      "ownerId",
      "name email"
    );

    if (!business) {
      return res.status(404).json({ message: "Business not found" });
    }

    res.json(business);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get businesses of logged-in owner
// @route   GET /api/business/my
// @access  Private (Business)
const getMyBusinesses = async (req, res) => {
  const businesses = await Business.find({ ownerId: req.user._id });
  res.json(businesses);
};

// @desc    Admin approve business
// @route   PUT /api/business/approve/:id
// @access  Private (Admin)
const approveBusiness = async (req, res) => {
  const business = await Business.findById(req.params.id);

  if (!business) {
    return res.status(404).json({
      message: "Business not found"
    });
  }

  business.approved = true;
  await business.save();

  res.json({ message: "Business approved" });
};

// @desc    Get ALL businesses (Admin)
// @route   GET /api/business/all
// @access  Private (Admin)
const getAllBusinesses = async (req, res) => {
  const businesses = await Business.find({}).populate("ownerId", "name email");
  res.json(businesses);
};

// @desc    Get business dashboard stats
// @route   GET /api/business/stats
// @access  Private (Business)
const getBusinessStats = async (req, res) => {
  try {
    const businesses = await Business.find({ ownerId: req.user._id });
    const businessIds = businesses.map(b => b._id);

    // Dynamic import to avoid circular dependency issues if any,
    // though strict ESM usually handles it, keeping it clean here.
    const Booking = (await import("../models/Booking.js")).default;

    const bookings = await Booking.find({
      businessId: { $in: businessIds }
    });

    const totalListings = businesses.length;
    const totalBookings = bookings.length;

    // Calculate simple earnings (assuming booking status 'confirmed' means paid)
    // We need price from business, but booking doesn't copy price snapshot.
    // For MVP, we'll sum up based on current business price associated with booking.
    // This is an approximation.
    let totalEarnings = 0;
    bookings.forEach(booking => {
      if (booking.status === "confirmed") {
        const business = businesses.find(b => b._id.equals(booking.businessId));
        if (business) {
          totalEarnings += business.price;
        }
      }
    });

    res.json({
      totalListings,
      totalBookings,
      totalEarnings,
      views: totalListings * 15 // Mock views data
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update business details
// @route   PUT /api/business/:id
// @access  Private (Business Owner)
const updateBusiness = async (req, res) => {
  try {
    const business = await Business.findById(req.params.id);

    if (!business) {
      return res.status(404).json({ message: "Business not found" });
    }

    // Check ownership
    if (business.ownerId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: "Not authorized" });
    }

    const {
      title,
      type,
      location,
      price,
      description,
      images,
      contactInfo,
      amenities,
      packages,
      policy,
      settings,
      coordinates
    } = req.body;

    business.title = title || business.title;
    business.type = type || business.type;
    business.location = location || business.location;
    business.price = price || business.price;
    business.description = description || business.description;
    business.images = images || business.images;
    business.contactInfo = contactInfo || business.contactInfo;
    business.amenities = amenities || business.amenities;
    business.packages = packages || business.packages;
    business.policy = policy || business.policy;
    business.settings = settings || business.settings;
    business.coordinates = coordinates || business.coordinates;

    const updatedBusiness = await business.save();
    res.json(updatedBusiness);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export {
  createBusiness,
  getApprovedBusinesses,
  getMyBusinesses,
  approveBusiness,
  getAllBusinesses,
  getBusinessStats,
  updateBusiness,
  getBusinessById
};
