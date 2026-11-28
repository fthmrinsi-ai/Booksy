const express = require("express");
const router = express.Router();

const { protectUser } = require("../../middleware/authMiddleware");

const {
  createOrder,
  getMyOrders,
  getMyOrderById,
  cancelMyOrder,
  requestOrderReturn,
} = require("../../controllers/user/orderController");

router.post("/", protectUser, createOrder);
router.get("/", protectUser, getMyOrders);
router.get("/:id", protectUser, getMyOrderById);

router.post("/:id/cancel", protectUser, cancelMyOrder);
router.post("/:id/return", protectUser, requestOrderReturn);

module.exports = router;
