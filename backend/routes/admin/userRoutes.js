const express = require("express");

const {
  getUsers,
  deleteUser,
  toggleUserBlock,
} = require("../../controllers/admin/userController");

const protectAdmin = require("../../middleware/adminAuthMiddleware");

const router = express.Router();

// Get all users
router.get("/", protectAdmin, getUsers);

// Delete user
router.delete("/:id", protectAdmin, deleteUser);

router.put("/:id/block", protectAdmin, toggleUserBlock);
module.exports = router;
