import User from "../models/User.js";
import Business from "../models/Business.js";
import Booking from "../models/Booking.js";
import generateToken from "../utils/generateToken.js";

// @desc    Get all users
// @route   GET /api/users
// @access  Private (Admin)
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find({});
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private (Admin)
const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (user) {
            await user.deleteOne();
            res.json({ message: "User removed" });
        } else {
            res.status(404);
            throw new Error("User not found");
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (user) {
            user.name = req.body.name || user.name;
            user.email = req.body.email || user.email;

            if (req.body.password) {
                user.password = req.body.password;
            }

            const updatedUser = await user.save();

            res.json({
                _id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                role: updatedUser.role,
                token: generateToken(updatedUser._id),
            });
        } else {
            res.status(404);
            throw new Error("User not found");
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get admin dashboard stats
// @route   GET /api/users/stats
// @access  Private (Admin)
const getDashboardStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalBusinesses = await Business.countDocuments();
        const totalBookings = await Booking.countDocuments();

        // 1. User Distribution
        const adminCount = await User.countDocuments({ role: "admin" });
        const businessCount = await User.countDocuments({ role: "business" });
        const userCount = await User.countDocuments({ role: "user" });

        // 2. Business Status
        const approvedBusinesses = await Business.countDocuments({ approved: true });
        const pendingBusinesses = await Business.countDocuments({ approved: false });

        // 3. Booking Status
        const confirmedBookings = await Booking.countDocuments({ status: "confirmed" });
        const pendingBookings = await Booking.countDocuments({ status: "pending" });
        const cancelledBookings = await Booking.countDocuments({ status: "cancelled" });

        // 4. Monthly Growth (Mock Data for Demo)
        const monthlyGrowth = [
            { name: "Jan", users: 10, businesses: 2 },
            { name: "Feb", users: 20, businesses: 5 },
            { name: "Mar", users: 45, businesses: 12 },
            { name: "Apr", users: 80, businesses: 20 },
            { name: "May", users: 120, businesses: 35 },
            { name: "Jun", users: 180, businesses: 50 },
        ];

        // 5. Total Revenue (Mock Calculation)
        const totalRevenue = confirmedBookings * 1500; // Assoc. avg ₹1500/booking

        res.json({
            totalUsers,
            totalBusinesses,
            totalBookings,
            totalRevenue,
            userDistribution: [
                { name: "Tourists", value: userCount },
                { name: "Businesses", value: businessCount },
                { name: "Admins", value: adminCount },
            ],
            businessStatus: [
                { name: "Approved", value: approvedBusinesses },
                { name: "Pending", value: pendingBusinesses },
            ],
            bookingStatus: [
                { name: "Confirmed", value: confirmedBookings },
                { name: "Pending", value: pendingBookings },
                { name: "Cancelled", value: cancelledBookings },
            ],
            monthlyGrowth
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export { getAllUsers, deleteUser, getDashboardStats, updateUserProfile };
