const express = require("express");

const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} = require("../../controllers/admin/productController");

const adminAuthMiddleware = require("../../middleware/adminAuthMiddleware");

const upload = require("../../middleware/uploadMiddleware");

const router = express.Router();

// Get all products
router.get("/", adminAuthMiddleware, getProducts);

// Get one product
router.get("/:id", adminAuthMiddleware, getProductById);

// Add product
router.post(
  "/",
  adminAuthMiddleware,
  upload.array("images", 10),
  createProduct,
);

// Edit product
router.put(
  "/:id",
  adminAuthMiddleware,
  upload.array("images", 10),
  updateProduct,
);

// Soft delete
router.delete("/:id", adminAuthMiddleware, deleteProduct);

module.exports = router;
