const express = require("express");
const connectDB = require("./config/db");
const authRoutes = require("./routes/auth");
const leadRoutes=require("./routes/lead")
const cors = require("cors");
const User = require("./models/User");
const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Connect DB
connectDB();

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/lead", leadRoutes);

app.get("/", (req, res) => res.send("API Running..."));

app.get("/api/users", async (req, res) => {
  try {
    const users = await User.find().select('-password'); // Exclude password field
    
    res.status(200).json({
      success: true,
      count: users.length,
      users
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      message: "Error fetching users", 
      error: err.message 
    });
  }
});



// Start server
app.listen(5000, () => console.log("Server running on port 5000"));
