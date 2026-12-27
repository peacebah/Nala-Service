
const User = require("../models/User");

// ==========================================
// GET CURRENTLY LOGGED-IN USER PROFILE
// ==========================================

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select("-password -roles");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json(user);
  } catch (error) {
    console.error("Get profile error:", error);

    return res.status(500).json({
      message: "Unable to retrieve user profile",
    });
  }
};
