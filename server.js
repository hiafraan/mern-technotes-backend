// Load environment variables from .env file
require("dotenv").config();

// Core dependencies
const express = require("express");
const path = require("path");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");
const cors = require("cors");

// Custom middleware and config
const { logger } = require("./middleware/logger");
const errorHandler = require("./middleware/errorHandler");
const connectDB = require("./config/dbConn");
const corsOptions = require("./config/corsOptions");

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3500;

// ====== Custom Middleware ====== //

// Request logging middleware (custom logger)
app.use(logger);

// Connect to MongoDB
connectDB();

// ====== Built-in Middleware ====== //

// Enable Cross-Origin Resource Sharing with custom options
app.use(cors(corsOptions));

// Parse JSON bodies (for API requests)
app.use(express.json());

// Parse cookies attached to the client request
app.use(cookieParser());

// Serve static files from "public" directory (e.g. CSS, images)
app.use(express.static(path.join(__dirname, "public")));

// ====== Routes ====== //

// Handle "/", "/index", and "/index.html" with modular routes
app.use("/", require("./routes/root"));
app.use("/auth", require("./routes/authRoutes"));
app.use("/users", require("./routes/userRoutes"));
app.use("/notes", require("./routes/noteRoutes"));

// ====== 404 Handler (Catch-all) ====== //
// Matches anything that wasn't matched before
app.all("/{*splat}", (req, res) => {
  res.status(404);

  if (req.accepts("html")) {
    res.sendFile(path.join(__dirname, "views", "404.html"));
  } else if (req.accepts("json")) {
    res.json({ message: "404 Not Found" });
  } else {
    res.type("txt").send("404 Not Found");
  }
});

// ====== Central Error Handler ====== //
app.use(errorHandler);

// ====== Start Server After DB Connect ====== //
mongoose.connection.once("open", async () => {
  // make callback async
  console.log("Connected to MongoDB");

  // ====== Create Admin User Automatically ====== //
  try {
    const createAdmin = require("./initAdmin"); // path to your script
    await createAdmin(); // now 'await' works because callback is async
  } catch (err) {
    console.error("Error creating admin:", err);
  }

  // Start server after admin is ensured
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});

// ====== MongoDB Error Logging ====== //
mongoose.connection.on("error", (err) => {
  console.error("MongoDB Error:", err);
  const { logEvents } = require("./middleware/logger");
  logEvents(
    `${err.no}: ${err.code}\t${err.syscall}\t${err.hostname}`,
    "mongoErrLog.log"
  );
});
