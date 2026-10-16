const express = require("express");
const router = express.Router();

const { protectUser } = require("../../middleware/authMiddleware");

const {
  getAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
} = require("../../controllers/user/addressController");

router.use(protectUser);

router.get("/", getAddresses);
router.post("/", createAddress);
router.put("/:id", updateAddress);
router.delete("/:id", deleteAddress);

module.exports = router;
