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

    // 1. Normalize Input
    const normalizedEmail = email.toLowerCase().trim();

    console.log(`[LOGIN ATTEMPT] Email: ${normalizedEmail}`);

    // 2. Find User
    const user = await User.findOne({ email: normalizedEmail }).select("+password");

    if (!user) {
      console.log(`[LOGIN FAILED] User not found: ${normalizedEmail}`);
      return res.status(401).json({
        message: "Invalid email or password (User not found)"
      });
    }

    // 3. Check Password
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      console.log(`[LOGIN FAILED] Invalid password for: ${normalizedEmail}`);
      return res.status(401).json({
        message: "Invalid email or password (Password incorrect)"
      });
    }

    console.log(`[LOGIN SUCCESS] User: ${user.name} (${user.role})`);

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
