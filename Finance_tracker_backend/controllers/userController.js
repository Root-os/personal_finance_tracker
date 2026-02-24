const User = require("../models/user");
const bcrypt = require("bcryptjs");

exports.getUserProfile = async (req, res) => {
  try {
    console.log("GET PROFILE");
    console.log("req.userId:", req.userId);
    console.log("req.user:", req.user);


    res.status(200).json({
      message: "Profile fetched successfully",
      user: req.user,
    });
  } catch (error) {
    console.error("Error fetching user profile:", error);
    res.status(500).json({ error: "Server error while fetching profile" });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const user = req.user;
    const { name, userName, password } = req.body;

    user.name = name || user.name;
    user.userName = userName || user.userName;

    if (password) {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(password, salt);
    }

    await user.save();

    res.json({
      message: "Profile updated successfully",
      user: {
        id: user.id,
        name: user.name,
        userName: user.userName,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    console.error("Error updating profile:", error);
    res.status(500).json({ error: "Server error while updating profile" });
  }
};

exports.deleteProfile = async (req, res) => {
  try {
    const user = req.user; // middleware attaches this

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    await user.destroy();

    res.json({ message: "Profile deleted successfully" });
  } catch (error) {
    console.error("Error deleting profile:", error);
    res.status(500).json({ error: "Server error while deleting profile" });
  }
};