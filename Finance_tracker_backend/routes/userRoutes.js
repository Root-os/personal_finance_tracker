const express = require("express");
const router = express.Router();
const auth = require("../controllers/auth");
const userController = require("../controllers/userController");
const authMiddleware = require("../middleware/authMiddleware");

// Register route
router.post("/register", auth.register);
router.post("/login", auth.login);

// Get user profile
router.get("/", authMiddleware, userController.getUserProfile);
router.put("/", authMiddleware, userController.updateProfile);
router.delete("/", authMiddleware, userController.deleteProfile);

module.exports = router;