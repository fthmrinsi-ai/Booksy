const express = require("express");

const router = express.Router();

const {
  addReview,
  getProductReviews,
} = require("../../controllers/user/reviewController");

const { protectUser } = require("../../middleware/authMiddleware");

router.post("/", protectUser, addReview);

router.get("/:productId", getProductReviews);

module.exports = router;
