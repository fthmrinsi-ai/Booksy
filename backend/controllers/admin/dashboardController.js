const Order = require("../../models/Order");
const Product = require("../../models/Product");
const User = require("../../models/User");

const getDashboardOverview = async (req, res) => {
  try {
    const lowStockThreshold = 5;

    const [
      totalOrders,
      totalCustomers,
      totalBooks,
      deliveredOrders,
      recentOrders,
      lowStockBooks,
      bestsellerOrders,
    ] = await Promise.all([
      Order.countDocuments(),

      User.countDocuments(),

      Product.countDocuments({
        isActive: true,
        isDeleted: false,
      }),

      Order.find({
        status: "Delivered",
      }).select("total paymentStatus"),

      Order.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("user", "name fullName email")
        .lean(),

      Product.find({
        isActive: true,
        isDeleted: false,
        stockQuantity: { $lte: lowStockThreshold },
      })
        .select("title author isbn stockQuantity images")
        .sort({ stockQuantity: 1 })
        .limit(5)
        .lean(),

      Order.find({
        status: { $ne: "Cancelled" },
      })
        .select("items")
        .lean(),
    ]);

    // Revenue from delivered orders.
    // For COD, confirm your order controller marks payment as Paid
    // when payment has actually been collected.
    const totalRevenue = deliveredOrders.reduce(
      (sum, order) => sum + Number(order.total || 0),
      0,
    );

    // Calculate book sales from order items.
    const bestsellerMap = new Map();

    bestsellerOrders.forEach((order) => {
      (order.items || []).forEach((item) => {
        const title = item.title || "Unknown Book";
        const key = title.trim().toLowerCase();

        if (!bestsellerMap.has(key)) {
          bestsellerMap.set(key, {
            title,
            quantitySold: 0,
          });
        }

        bestsellerMap.get(key).quantitySold += Number(item.quantity || 0);
      });
    });

    const topSellingBooks = Array.from(bestsellerMap.values())
      .sort((a, b) => b.quantitySold - a.quantitySold)
      .slice(0, 5);

    const maxSales = Math.max(
      1,
      ...topSellingBooks.map((book) => book.quantitySold),
    );

    const formattedTopSellingBooks = topSellingBooks.map((book) => ({
      ...book,
      percentage: Math.round((book.quantitySold / maxSales) * 100),
    }));

    res.status(200).json({
      success: true,
      stats: {
        totalRevenue,
        totalOrders,
        totalCustomers,
        totalBooks,
      },
      recentOrders: recentOrders.map((order) => ({
        _id: order._id,
        orderId: order.orderId,
        customer:
          order.user?.name ||
          order.user?.fullName ||
          order.user?.email ||
          "Customer",
        products: (order.items || [])
          .map((item) => item.title)
          .filter(Boolean)
          .join(", "),
        total: order.total,
        status: order.status,
        createdAt: order.createdAt,
      })),
      topSellingBooks: formattedTopSellingBooks,
      lowStockBooks,
    });
  } catch (error) {
    console.error("Dashboard overview error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to load dashboard overview",
    });
  }
};

module.exports = { getDashboardOverview };
