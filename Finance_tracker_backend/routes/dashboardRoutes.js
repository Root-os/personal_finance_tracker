const express = require("express");
const router = express.Router();
const dashboardStatController = require("../controllers/dashboardStat");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/stats", authMiddleware, dashboardStatController.getDashboardStats);

module.exports = router;