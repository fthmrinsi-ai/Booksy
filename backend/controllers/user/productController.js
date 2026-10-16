const Product = require("../../models/Product");
const Review = require("../../models/Review");

const getProducts = async (req, res) => {
  try {
    const products = await Product.find({
      isDeleted: false,
      isActive: true,
    }).sort({
      createdAt: -1,
    });

    const productsWithRatings = await Promise.all(
      products.map(async (product) => {
        const reviews = await Review.find({
          product: product._id,
        }).select("rating");

        const totalReviews = reviews.length;

        const totalRating = reviews.reduce(
          (sum, review) => sum + review.rating,
          0,
        );

        const averageRating =
          totalReviews > 0
            ? Number((totalRating / totalReviews).toFixed(1))
            : 0;

        return {
          ...product.toObject(),
          averageRating,
          totalReviews,
        };
      }),
    );

    res.status(200).json({
      success: true,
      products: productsWithRatings,
    });
  } catch (error) {
    console.error("Get User Products Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch products",
    });
  }
};

const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product || product.isDeleted) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    if (product.isActive === false) {
      return res.status(403).json({
        success: false,
        message: "This product is currently unavailable.",
      });
    }

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    console.error("Get Product Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to load product",
    });
  }
};
module.exports = {
  getProducts,
  getProductById,
};
