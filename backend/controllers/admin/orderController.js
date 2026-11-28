const mongoose = require("mongoose");
const Order = require("../../models/Order");
const Product = require("../../models/Product");

const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Processing",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];

const CANCELLABLE_STATUSES = ["Pending", "Confirmed", "Processing", "Packed"];

const RETURN_STATUSES = [
  "Not Requested",
  "Requested",
  "Approved",
  "Rejected",
  "Completed",
];

const getNextStatus = (currentStatus) => {
  const index = ORDER_STATUSES.indexOf(currentStatus);

  if (index === -1 || index === ORDER_STATUSES.length - 1) {
    return null;
  }

  return ORDER_STATUSES[index + 1];
};

const getOrderQuery = (id) => {
  if (mongoose.Types.ObjectId.isValid(id)) {
    return {
      $or: [{ _id: id }, { orderId: id }],
    };
  }

  return { orderId: id };
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getOrders = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 1000,
      search = "",
      status = "All",
      returnStatus = "All",
      sort = "newest",
    } = req.query;

    const pageNumber = Math.max(1, Math.floor(Number(page) || 1));
    const limitNumber = Math.min(
      1000,
      Math.max(1, Math.floor(Number(limit) || 1000)),
    );

    const filter = {};

    if (status !== "All") {
      if (![...ORDER_STATUSES, "Cancelled"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid order status filter",
        });
      }

      filter.status = status;
    }

    if (returnStatus !== "All") {
      if (!RETURN_STATUSES.includes(returnStatus)) {
        return res.status(400).json({
          success: false,
          message: "Invalid return status filter",
        });
      }

      filter.returnStatus = returnStatus;
    }

    if (typeof search === "string" && search.trim()) {
      filter.orderId = {
        $regex: escapeRegex(search.trim()),
        $options: "i",
      };
    }

    let sortOption = { createdAt: -1 };

    if (sort === "oldest") {
      sortOption = { createdAt: 1 };
    } else if (sort === "highest") {
      sortOption = { total: -1 };
    } else if (sort === "lowest") {
      sortOption = { total: 1 };
    }

    const totalOrders = await Order.countDocuments(filter);

    const orders = await Order.find(filter)
      .populate("user", "name email contact")
      .sort(sortOption)
      .skip((pageNumber - 1) * limitNumber)
      .limit(limitNumber);

    return res.status(200).json({
      success: true,
      orders,
      pagination: {
        currentPage: pageNumber,
        totalPages: Math.ceil(totalOrders / limitNumber),
        totalOrders,
        limit: limitNumber,
      },
    });
  } catch (error) {
    console.error("Get Orders Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load orders",
    });
  }
};

const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findOne(getOrderQuery(id)).populate(
      "user",
      "name email contact createdAt",
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.error("Get Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load order",
    });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, cancelReason } = req.body;

    if (!ORDER_STATUSES.includes(status) && status !== "Cancelled") {
      return res.status(400).json({
        success: false,
        message: "Invalid order status",
      });
    }

    const order = await Order.findOne(getOrderQuery(id));

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const currentStatus = order.status;
    const nextStatus = getNextStatus(currentStatus);

    const isCancellation =
      status === "Cancelled" && CANCELLABLE_STATUSES.includes(currentStatus);

    if (status !== nextStatus && !isCancellation) {
      return res.status(400).json({
        success: false,
        message: nextStatus
          ? `Invalid status change. The next status must be ${nextStatus}.`
          : "This order cannot be moved to another status.",
      });
    }

    if (isCancellation) {
      order.cancelReason =
        typeof cancelReason === "string" && cancelReason.trim()
          ? cancelReason.trim()
          : "Cancelled by admin";

      order.cancelledAt = new Date();
    }

    order.status = status;

    if (status === "Delivered") {
      order.deliveredAt = new Date();
    }

    await order.save();

    if (isCancellation) {
      try {
        await Product.bulkWrite(
          order.items.map((item) => ({
            updateOne: {
              filter: {
                _id: item.product,
              },
              update: {
                $inc: {
                  stockQuantity: item.quantity,
                },
              },
            },
          })),
        );
      } catch (stockError) {
        console.error(
          "Admin Cancellation Stock Restoration Error:",
          stockError,
        );

        return res.status(500).json({
          success: false,
          message:
            "The order was cancelled, but stock restoration failed. Please contact support.",
          order,
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: isCancellation
        ? "Order cancelled successfully"
        : "Order status updated successfully",
      order,
    });
  } catch (error) {
    console.error("Update Order Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update order status",
    });
  }
};

const updateReturnStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { returnStatus } = req.body;

    const allowedStatuses = ["Approved", "Rejected", "Completed"];

    if (!allowedStatuses.includes(returnStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid return status",
      });
    }

    const order = await Order.findOne(getOrderQuery(id));

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (order.status !== "Delivered") {
      return res.status(400).json({
        success: false,
        message: "Only delivered orders can be returned",
      });
    }

    const currentReturnStatus = order.returnStatus || "Not Requested";

    if (currentReturnStatus === "Requested") {
      if (!["Approved", "Rejected"].includes(returnStatus)) {
        return res.status(400).json({
          success: false,
          message: "A requested return can only be approved or rejected",
        });
      }
    } else if (
      currentReturnStatus === "Approved" &&
      returnStatus === "Completed"
    ) {
      // Valid transition
    } else {
      return res.status(400).json({
        success: false,
        message: "Invalid return status transition",
      });
    }

    order.returnStatus = returnStatus;
    order.returnProcessedAt = new Date();

    await order.save();

    return res.status(200).json({
      success: true,
      message: `Return request ${returnStatus.toLowerCase()} successfully`,
      order,
    });
  } catch (error) {
    console.error("Update Return Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update return status",
    });
  }
};

module.exports = {
  getOrders,
  getOrderById,
  updateOrderStatus,
  updateReturnStatus,
};
