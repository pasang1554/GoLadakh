import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";

// @desc    Register user or business (NO ADMIN from frontend)
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        message: "User already exists"
      });
    }

    // 🔐 SAFE ROLE LOGIC
    // Only allow business, otherwise default to user
    const allowedRole =
      role === "business" ? "business" : "user";

    const user = await User.create({
      name,
      email,
      password,
      role: allowedRole
    });

    return res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id)
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select("+password");

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    return res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id)
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
};

export { registerUser, loginUser };
