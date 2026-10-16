const Order = require("../../models/Order");
const Product = require("../../models/Product");

const getBestsellers = async (req, res) => {
  try {
    // Count quantities only from delivered orders

    const sales = await Order.aggregate([
      {
        $match: {
          status: { $ne: "Cancelled" },
        },
      },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.product",
          soldCount: { $sum: "$items.quantity" },
        },
      },
      { $sort: { soldCount: -1 } },
    ]);

    if (sales.length === 0) {
      return res.status(200).json({
        success: true,
        products: [],
      });
    }

    const soldCounts = new Map(
      sales.map((item) => [String(item._id), item.soldCount]),
    );

    const products = await Product.find({
      _id: { $in: sales.map((item) => item._id) },
      isActive: true,
      isDeleted: { $ne: true },
    }).lean();
    const rankedProducts = products
      .map((product) => ({
        ...product,
        soldCount: soldCounts.get(String(product._id)) || 0,
      }))
      .filter((product) => product.soldCount > 5)
      .sort((a, b) => b.soldCount - a.soldCount);
    return res.status(200).json({
      success: true,
      products: rankedProducts,
    });
  } catch (error) {
    console.error("Get Bestsellers Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load bestsellers",
    });
  }
};

module.exports = { getBestsellers };
