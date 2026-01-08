import Business from "../models/Business.js";

// @desc    Create new business listing
// @route   POST /api/business
// @access  Private (Business)
const createBusiness = async (req, res) => {
  try {
    const { title, type, location, price, description } = req.body;

    if (!title || !type || !location || !price || !description) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    const business = await Business.create({
      ownerId: req.user._id,
      title,
      type,
      location,
      price,
      description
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

export {
  createBusiness,
  getApprovedBusinesses,
  getMyBusinesses,
  approveBusiness
};
