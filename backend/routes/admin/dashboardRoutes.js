const express = require("express");
const adminAuthMiddleware = require("../../middleware/adminAuthMiddleware");
const {
  getDashboardOverview,
} = require("../../controllers/admin/dashboardController");

const router = express.Router();

router.get("/", adminAuthMiddleware, getDashboardOverview);

module.exports = router;
