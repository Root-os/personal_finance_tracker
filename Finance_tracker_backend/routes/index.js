const express = require("express");
const router = express.Router();

router.use("/user", require("./userRoutes"));
router.use("/category", require("./categoryRoutes"));
router.use("/transactions", require("./transactionRoutes"));
router.use("/dashboard", require("./dashboardRoutes"));

module.exports = router;