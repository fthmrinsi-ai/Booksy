const Review = require("../../models/Review");
const Order = require("../../models/Order");

// ADD REVIEW
const addReview = async (req, res) => {
  try {
    const { productId, rating, review } = req.body;
    const userId = req.user._id;

    // Validate rating
    if (!productId || !rating) {
      return res.status(400).json({
        success: false,
        message: "Product and rating are required",
      });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5",
      });
    }

    // Check if user purchased this product
    const order = await Order.findOne({
      user: userId,
      status: "Delivered",
      "items.product": productId,
    });

    if (!order) {
      return res.status(403).json({
        success: false,
        message: "You can review this book only after it is delivered",
      });
    }

    // Check if user already reviewed this product
    const existingReview = await Review.findOne({
      user: userId,
      product: productId,
    });

    if (existingReview) {
      return res.status(409).json({
        success: false,
        message: "You have already reviewed this book",
      });
    }

    // Create review
    const newReview = await Review.create({
      user: userId,
      product: productId,
      rating,
      review: review?.trim() || "",
    });

    return res.status(201).json({
      success: true,
      message: "Review submitted successfully",
      review: newReview,
    });
  } catch (error) {
    console.error("Add Review Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit review",
    });
  }
};
// GET PRODUCT REVIEWS
const getProductReviews = async (req, res) => {
  try {
    const { productId } = req.params;

    const reviews = await Review.find({
      product: productId,
    })
      .populate("user", "name")
      .sort({ createdAt: -1 });

    // Calculate average rating
    const totalReviews = reviews.length;

    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);

    const averageRating = totalReviews > 0 ? totalRating / totalReviews : 0;

    return res.status(200).json({
      success: true,
      reviews,
      totalReviews,
      averageRating: Number(averageRating.toFixed(1)),
    });
  } catch (error) {
    console.error("Get Product Reviews Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch reviews",
    });
  }
};
module.exports = {
  addReview,
  getProductReviews,
};
