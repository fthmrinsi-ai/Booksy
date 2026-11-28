const express = require("express");

const {
  getUsers,
  deleteUser,
  toggleUserBlock,
  getUserDetails,
} = require("../../controllers/admin/userController");

const protectAdmin = require("../../middleware/adminAuthMiddleware");

const router = express.Router();

router.get("/", protectAdmin, getUsers);
router.get("/:id", protectAdmin, getUserDetails);

router.delete("/:id", protectAdmin, deleteUser);

router.put("/:id/block", protectAdmin, toggleUserBlock);
module.exports = router;
