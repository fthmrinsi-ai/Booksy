const express = require("express");

const {
  getOrders,
  getOrderById,
  updateOrderStatus,
} = require("../../controllers/admin/orderController");

const adminAuthMiddleware = require("../../middleware/adminAuthMiddleware");

const router = express.Router();

// GET ALL ORDERS
router.get("/", adminAuthMiddleware, getOrders);

// GET SINGLE ORDER
router.get("/:id", adminAuthMiddleware, getOrderById);

// UPDATE ORDER STATUS
router.put("/:id/status", adminAuthMiddleware, updateOrderStatus);

module.exports = router;
