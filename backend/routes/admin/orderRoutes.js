const express = require("express");

const {
  getOrders,
  getOrderById,
  updateOrderStatus,
  updateReturnStatus,
} = require("../../controllers/admin/orderController");

const adminAuthMiddleware = require("../../middleware/adminAuthMiddleware");

const router = express.Router();

router.get("/", adminAuthMiddleware, getOrders);

router.get("/:id", adminAuthMiddleware, getOrderById);

router.put("/:id/status", adminAuthMiddleware, updateOrderStatus);

router.put("/:id/return-status", adminAuthMiddleware, updateReturnStatus);

module.exports = router;
