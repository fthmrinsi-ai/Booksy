const express = require("express");

const {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} = require("../../controllers/admin/categoryController");

const adminAuthMiddleware = require("../../middleware/adminAuthMiddleware");
const upload = require("../../middleware/uploadMiddleware");

const router = express.Router();

router.get("/", adminAuthMiddleware, getCategories);

router.get("/:id", adminAuthMiddleware, getCategoryById);

router.post(
  "/",
  adminAuthMiddleware,
  upload.fields([
    { name: "categoryImage", maxCount: 1 },
    { name: "heroImage", maxCount: 1 },
  ]),
  createCategory,
);

router.put(
  "/:id",
  adminAuthMiddleware,
  upload.fields([
    { name: "categoryImage", maxCount: 1 },
    { name: "heroImage", maxCount: 1 },
  ]),
  updateCategory,
);

router.delete("/:id", adminAuthMiddleware, deleteCategory);

module.exports = router;
