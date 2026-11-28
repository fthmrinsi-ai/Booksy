const express = require("express");
const { getAnalytics } = require("../../controllers/admin/analyticsController");
const adminAuthMiddleware = require("../../middleware/adminAuthMiddleware");

const router = express.Router();

router.get("/", adminAuthMiddleware, getAnalytics);

module.exports = router;
