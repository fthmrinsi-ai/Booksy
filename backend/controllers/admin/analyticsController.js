const Order = require("../../models/Order");
const Product = require("../../models/Product");

const TIME_ZONE = "Asia/Kolkata";

const getLocalDate = (date = new Date()) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);

const shiftDate = (dateString, days) => {
  const date = new Date(`${dateString}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

const getDateRange = (period, from, to) => {
  const today = getLocalDate();
  const todayStart = new Date(`${today}T00:00:00+05:30`);

  if (period === "custom") {
    if (
      !from ||
      !to ||
      !/^\d{4}-\d{2}-\d{2}$/.test(from) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(to) ||
      from > to
    ) {
      return null;
    }

    const start = new Date(`${from}T00:00:00+05:30`);
    const end = new Date(`${shiftDate(to, 1)}T00:00:00+05:30`);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return null;
    }

    return { start, end };
  }

  let startDate = today;

  switch (period) {
    case "today":
      startDate = today;
      break;
    case "yesterday":
      startDate = shiftDate(today, -1);
      return {
        start: new Date(`${startDate}T00:00:00+05:30`),
        end: todayStart,
      };
    case "last7days":
      startDate = shiftDate(today, -6);
      break;
    case "last30days":
      startDate = shiftDate(today, -29);
      break;
    case "thisMonth":
      startDate = `${today.slice(0, 7)}-01`;
      break;
    default:
      startDate = shiftDate(today, -29);
  }

  return {
    start: new Date(`${startDate}T00:00:00+05:30`),
    end: new Date(),
  };
};

const getAnalytics = async (req, res) => {
  try {
    const { period = "last30days", from, to } = req.query;
    const dateRange = getDateRange(period, from, to);

    if (!dateRange) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid date range.",
      });
    }

    const dateMatch = {
      createdAt: {
        $gte: dateRange.start,
        $lt: dateRange.end,
      },
    };

    const nonCancelledMatch = {
      ...dateMatch,
      status: { $ne: "Cancelled" },
    };

    const [
      overviewResult,
      paymentResult,
      dailyResult,
      monthlyResult,
      yearlyResult,
      categoryResult,
      productsSoldResult,
    ] = await Promise.all([
      Order.aggregate([
        { $match: dateMatch },
        {
          $group: {
            _id: null,
            totalOrders: { $sum: 1 },
            completedOrders: {
              $sum: { $cond: [{ $eq: ["$status", "Delivered"] }, 1, 0] },
            },
            pendingOrders: {
              $sum: {
                $cond: [
                  {
                    $in: [
                      "$status",
                      ["Pending", "Shipped", "Out for Delivery"],
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
            cancelledOrders: {
              $sum: { $cond: [{ $eq: ["$status", "Cancelled"] }, 1, 0] },
            },
            totalSales: {
              $sum: {
                $cond: [{ $ne: ["$status", "Cancelled"] }, "$total", 0],
              },
            },
            totalRevenue: {
              $sum: {
                $cond: [{ $eq: ["$status", "Delivered"] }, "$total", 0],
              },
            },
            totalDiscounts: {
              $sum: {
                $cond: [{ $ne: ["$status", "Cancelled"] }, "$discount", 0],
              },
            },
            deliveredOrderCount: {
              $sum: { $cond: [{ $eq: ["$status", "Delivered"] }, 1, 0] },
            },
          },
        },
      ]),

      Order.aggregate([
        { $match: dateMatch },
        {
          $group: {
            _id: {
              method: "$paymentMethod",
              status: "$paymentStatus",
            },
            count: { $sum: 1 },
            amount: {
              $sum: {
                $cond: [{ $ne: ["$status", "Cancelled"] }, "$total", 0],
              },
            },
          },
        },
      ]),

      Order.aggregate([
        { $match: nonCancelledMatch },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$createdAt",
                timezone: TIME_ZONE,
              },
            },
            sales: { $sum: "$total" },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),

      Order.aggregate([
        { $match: nonCancelledMatch },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m",
                date: "$createdAt",
                timezone: TIME_ZONE,
              },
            },
            sales: { $sum: "$total" },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),

      Order.aggregate([
        { $match: nonCancelledMatch },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y",
                date: "$createdAt",
                timezone: TIME_ZONE,
              },
            },
            sales: { $sum: "$total" },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),

      Order.aggregate([
        { $match: nonCancelledMatch },
        { $unwind: "$items" },
        {
          $lookup: {
            from: Product.collection.name,
            localField: "items.product",
            foreignField: "_id",
            as: "productDetails",
          },
        },
        {
          $unwind: {
            path: "$productDetails",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $group: {
            _id: {
              $ifNull: ["$productDetails.category", "Uncategorized"],
            },
            sales: { $sum: "$items.itemTotal" },
            quantity: { $sum: "$items.quantity" },
          },
        },
        { $sort: { sales: -1 } },
      ]),

      Order.aggregate([
        { $match: nonCancelledMatch },
        { $unwind: "$items" },
        {
          $group: {
            _id: null,
            productsSold: { $sum: "$items.quantity" },
          },
        },
      ]),
    ]);

    const overview = overviewResult[0] || {
      totalOrders: 0,
      completedOrders: 0,
      pendingOrders: 0,
      cancelledOrders: 0,
      totalSales: 0,
      totalRevenue: 0,
      totalDiscounts: 0,
      deliveredOrderCount: 0,
    };

    const eligibleOrders = overview.totalOrders - overview.cancelledOrders;

    const paymentMethods = {
      COD: { count: 0, amount: 0 },
      UPI: { count: 0, amount: 0 },
      Card: { count: 0, amount: 0 },
      Online: { count: 0, amount: 0 },
    };

    const paymentStatuses = {
      Paid: { count: 0, amount: 0 },
      Pending: { count: 0, amount: 0 },
      Failed: { count: 0, amount: 0 },
    };

    paymentResult.forEach((item) => {
      const method = item._id.method;
      const status = item._id.status;

      if (paymentMethods[method]) {
        paymentMethods[method].count += item.count;
        paymentMethods[method].amount += item.amount;
      }

      if (paymentStatuses[status]) {
        paymentStatuses[status].count += item.count;
        paymentStatuses[status].amount += item.amount;
      }
    });

    const totalRevenue = overview.totalRevenue || 0;
    const totalRefunds = 0;

    res.status(200).json({
      success: true,
      dateRange: {
        start: dateRange.start,
        end: dateRange.end,
        timeZone: TIME_ZONE,
      },
      overview: {
        totalSales: overview.totalSales || 0,
        totalOrders: overview.totalOrders || 0,
        totalRevenue,
        productsSold: productsSoldResult[0]?.productsSold || 0,
        averageOrderValue:
          eligibleOrders > 0 ? overview.totalSales / eligibleOrders : 0,
        totalDiscounts: overview.totalDiscounts || 0,
        totalRefunds,
        netRevenue: totalRevenue - totalRefunds,
      },
      summary: {
        totalOrders: overview.totalOrders || 0,
        completedOrders: overview.completedOrders || 0,
        pendingOrders: overview.pendingOrders || 0,
        cancelledOrders: overview.cancelledOrders || 0,
        returnedOrders: 0,
      },
      paymentReport: {
        methods: paymentMethods,
        statuses: paymentStatuses,
      },
      charts: {
        dailySales: dailyResult,
        monthlySales: monthlyResult,
        yearlySales: yearlyResult,
        categorySales: categoryResult,
        paymentMethodSales: Object.entries(paymentMethods).map(
          ([name, values]) => ({
            name,
            sales: values.amount,
            orders: values.count,
          }),
        ),
      },
      limitations: {
        refundsSupported: false,
        returnsSupported: false,
        onlinePaymentsSupported: false,
      },
    });
  } catch (error) {
    console.error("Get Analytics Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to load analytics report.",
    });
  }
};

module.exports = { getAnalytics };
