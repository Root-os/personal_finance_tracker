const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const morgan = require("morgan");
require("dotenv").config();
const routes = require("./routes"); 

const { sequelize, connectDB } = require("./config/db"); // import DB
// register models so they are defined on the Sequelize instance before sync
require("./models");
const app = express();

// Security & middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));


app.use("/api", routes); 

// Connect DB and sync tables
const startServer = async () => {
  try {
    await connectDB(); // connect to DB
    await sequelize.sync({ alter: true });
    console.log("✅ All tables synced successfully");

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("❌ Server failed to start:", error.message);
  }
};

startServer();

// API route
app.get("/api", (req, res) => {
  res.json({ message: "API is working 🚀" });
});
