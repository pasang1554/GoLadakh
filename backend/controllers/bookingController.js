import Booking from "../models/Booking.js";

// @desc    Create new booking
// @route   POST /api/bookings
// @access  Private (User)
const createBooking = async (req, res) => {
  try {
    console.log("--- CREATE BOOKING REQUEST ---");
    console.log(req.body);
    console.log("-------------------------------");

    const {
      businessId,
      date,
      fullName,
      mobile,
      email,
      paymentMethod,
      specialNote,
      termsAccepted,
      totalPrice,
      checkInDate,
      checkOutDate,
      guests,
      pickupLocation,
      dropLocation,
      visitTime,
      rentalDuration,
      licenseVerified
    } = req.body;

    // Fix: If checkInDate is provided but date is empty (Homestay), use checkInDate as the main date
    const finalDate = date || checkInDate;

    if (!businessId || !finalDate || !fullName || !mobile || !paymentMethod) {
      return res.status(400).json({
        message: "Missing required booking details (Business ID, Date, Name, Mobile, Payment)"
      });
    }

    const booking = await Booking.create({
      userId: req.user._id,
      businessId,
      date: finalDate,
      fullName,
      mobile,
      email,
      paymentMethod,
      specialNote,
      termsAccepted,
      totalPrice,
      checkInDate,
      checkOutDate,
      guests,
      pickupLocation,
      dropLocation,
      visitTime,
      rentalDuration,
      licenseVerified
    });

    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// @desc    Get bookings of logged-in user
// @route   GET /api/bookings/my
// @access  Private (User)
const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      userId: req.user._id
    }).populate("businessId", "title location price type");

    res.json(bookings);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// @desc    Get bookings for business owner
// @route   GET /api/bookings/business
// @access  Private (Business)
const getBusinessBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate({
        path: "businessId",
        match: { ownerId: req.user._id }
      })
      .populate("userId", "name email");

    // Keep only bookings for this owner
    const filtered = bookings.filter(b => b.businessId !== null);

    res.json(filtered);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// @desc    Update booking status
// @route   PUT /api/bookings/:id
// @access  Private (Business)
const updateBookingStatus = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found"
      });
    }

    booking.status = req.body.status || booking.status;
    await booking.save();

    res.json(booking);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// @desc    Get ALL bookings (Admin)
// @route   GET /api/bookings/all
// @access  Private (Admin)
const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({})
      .populate("userId", "name email")
      .populate("businessId", "title location");
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update booking status (Admin)
// @route   PUT /api/bookings/admin/:id
// @access  Private (Admin)
const adminUpdateBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    booking.status = req.body.status || booking.status;
    await booking.save();

    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export {
  createBooking,
  getMyBookings,
  getBusinessBookings,
  updateBookingStatus,
  getAllBookings,
  adminUpdateBooking
};
