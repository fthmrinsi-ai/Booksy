const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const userAuthRoutes = require("./routes/user/authRoutes");
const userProfileRoutes = require("./routes/user/profileRoutes");
const userPasswordRoutes = require("./routes/user/passwordRoutes");
const adminUserRoutes = require("./routes/admin/userRoutes");
const adminAuthRoutes = require("./routes/admin/adminAuthRoutes");
const adminProductRoutes = require("./routes/admin/productRoutes");
const userProductRoutes = require("./routes/user/productRoutes");
const adminInventoryRoutes = require("./routes/admin/inventoryRoutes");
const adminCategoryRoutes = require("./routes/admin/categoryRoutes");
const adminOrderRoutes = require("./routes/admin/orderRoutes");
const userOrderRoutes = require("./routes/user/orderRoutes");
const userCategoryRoutes = require("./routes/user/categoryRoutes");
const reviewRoutes = require("./routes/user/reviewRoutes");
const addressRoutes = require("./routes/user/addressRoutes");
const bestsellerRoutes = require("./routes/user/bestsellerRoutes");
const adminDashboardRoutes = require("./routes/admin/dashboardRoutes");
const adminAnalyticsRoutes = require("./routes/admin/analyticsRoutes");
const path = require("path");
const app = express();
const allowedOrigins = [
  "https://booksy-liard.vercel.app",
  "https://booksy-hkfgd5q1u-booksy3.vercel.app",
  "https://booksy-rbewr0h1o-booksy3.vercel.app",
  "https://booksy-ten-gules.vercel.app",
  "http://localhost:5173",
];
const corsOptions = {
  origin: (origin, callback) => {
    console.log("Incoming frontend origin:", origin);

    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    console.log("Blocked frontend origin:", origin);
    return callback(null, false);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));
app.options(/.*/, cors(corsOptions));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Booksy API is running",
  });
});

// User routes
app.use("/api/user/auth", userAuthRoutes);
app.use("/api/user/profile", userProfileRoutes);
app.use("/api/user/password", userPasswordRoutes);
app.use("/api/user/products", bestsellerRoutes);
app.use("/api/user/products", userProductRoutes);
app.use("/api/user/orders", userOrderRoutes);
app.use("/api/user/categories", userCategoryRoutes);
app.use("/api/user/reviews", reviewRoutes);
app.use("/api/user/addresses", addressRoutes);

//Admin routes
app.use("/api/admin/auth", adminAuthRoutes);
app.use("/api/admin/users", adminUserRoutes);
app.use("/api/admin/products", adminProductRoutes);
app.use("/api/admin/inventory", adminInventoryRoutes);
app.use("/api/admin/categories", adminCategoryRoutes);
app.use("/api/admin/orders", adminOrderRoutes);
app.use("/api/admin/dashboard", adminDashboardRoutes);
app.use("/api/admin/analytics", adminAnalyticsRoutes);
module.exports = app;
