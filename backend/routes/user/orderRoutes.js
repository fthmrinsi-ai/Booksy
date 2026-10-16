const express = require("express");

const {
  createOrder,
  getMyOrders,
  getMyOrderById,
} = require("../../controllers/user/orderController");

const { protectUser } = require("../../middleware/authMiddleware");

const router = express.Router();
router.use((req, res, next) => {
  console.log("ORDER ROUTE HIT:", req.method, req.originalUrl);
  next();
});

router.post("/", protectUser, createOrder);

router.get("/", protectUser, getMyOrders);

router.get("/:id", protectUser, getMyOrderById);

module.exports = router;
