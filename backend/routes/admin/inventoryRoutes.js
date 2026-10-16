const express = require("express");

const {
  getInventory,
  updateStock,
} = require("../../controllers/admin/inventoryController");

const adminAuthMiddleware = require("../../middleware/adminAuthMiddleware");

const router = express.Router();

// Get inventory
router.get("/", adminAuthMiddleware, getInventory);

// Update stock
router.put("/:id/stock", adminAuthMiddleware, updateStock);

module.exports = router;
