const mongoose = require("mongoose");
const Order = require("../../models/Order");
const Product = require("../../models/Product");

const CANCELLABLE_STATUSES = ["Pending", "Confirmed", "Processing", "Packed"];
const API_BASE_URL = process.env.SERVER_URL || "http://localhost:5000";
const createOrder = async (req, res) => {
  let createdOrder = null;
  const updatedStock = [];

  try {
    const { items, shippingAddress, paymentMethod = "COD" } = req.body;

    // Validate cart
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty",
      });
    }
    if (
      !shippingAddress ||
      !shippingAddress.name?.trim() ||
      !shippingAddress.address?.trim() ||
      !shippingAddress.city?.trim() ||
      !shippingAddress.state?.trim() ||
      !shippingAddress.zip?.toString().trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a complete shipping address",
      });
    }

    if (paymentMethod !== "COD") {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method",
      });
    }

    const quantities = new Map();

    for (const item of items) {
      const productId = item.product;
      const quantity = Number(item.quantity);

      if (
        !productId ||
        !mongoose.Types.ObjectId.isValid(productId) ||
        !Number.isSafeInteger(quantity) ||
        quantity < 1
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product or quantity",
        });
      }

      const id = productId.toString();

      quantities.set(id, (quantities.get(id) || 0) + quantity);

      if (!Number.isSafeInteger(quantities.get(id))) {
        return res.status(400).json({
          success: false,
          message: "Invalid product quantity",
        });
      }
    }

    const orderItems = [];

    let subtotal = 0;
    let totalDiscount = 0;

    for (const [productId, quantity] of quantities) {
      const product = await Product.findOne({
        _id: productId,
        isDeleted: { $ne: true },
        isActive: true,
      });

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found or unavailable",
        });
      }

      if (
        !Number.isSafeInteger(product.stockQuantity) ||
        product.stockQuantity < quantity
      ) {
        return res.status(400).json({
          success: false,
          message: `${product.title} does not have enough stock`,
        });
      }

      const price = Number(product.price);

      if (!Number.isFinite(price) || price < 0) {
        return res.status(400).json({
          success: false,
          message: `Invalid price for ${product.title}`,
        });
      }

      const discountPercent = Math.min(
        100,
        Math.max(0, Number(product.discount) || 0),
      );

      const discountPerItem = Math.round(price * discountPercent) / 100;

      const finalPrice = Math.round((price - discountPerItem) * 100) / 100;

      const itemTotal = Math.round(finalPrice * quantity * 100) / 100;

      subtotal += price * quantity;
      totalDiscount += discountPerItem * quantity;

      const productImage = product.images?.[0] || "";
      const image = productImage.startsWith("http")
        ? productImage
        : productImage
          ? `${API_BASE_URL}${productImage.startsWith("/") ? "" : "/"}${productImage}`
          : "";
      orderItems.push({
        product: product._id,
        title: product.title,
        image,
        price,
        discount: discountPercent,
        quantity,
        itemTotal,
      });
    }

    subtotal = Math.round(subtotal * 100) / 100;
    totalDiscount = Math.round(totalDiscount * 100) / 100;

    const discountedSubtotal = Math.max(
      Math.round((subtotal - totalDiscount) * 100) / 100,
      0,
    );

    const tax = Math.round(discountedSubtotal * 0.05 * 100) / 100;

    const shippingCharge = 0;

    const total =
      Math.round((discountedSubtotal + tax + shippingCharge) * 100) / 100;

    const orderId = `BKS-${Date.now()}`;

    createdOrder = await Order.create({
      orderId,
      user: req.user._id,
      items: orderItems,

      shippingAddress: {
        name: shippingAddress.name.trim(),
        address: shippingAddress.address.trim(),
        city: shippingAddress.city.trim(),
        state: shippingAddress.state.trim(),
        zip: shippingAddress.zip.toString().trim(),
        country: shippingAddress.country?.trim() || "India",
        contact: shippingAddress.contact?.trim() || "",
      },

      subtotal,
      discount: totalDiscount,
      tax,
      shippingCharge,
      total,

      paymentMethod: "COD",
      paymentStatus: "Pending",
      status: "Pending",
    });

    for (const item of orderItems) {
      const stockUpdate = await Product.updateOne(
        {
          _id: item.product,
          isActive: true,
          isDeleted: { $ne: true },
          stockQuantity: { $gte: item.quantity },
        },
        {
          $inc: {
            stockQuantity: -item.quantity,
          },
        },
      );

      if (stockUpdate.modifiedCount !== 1) {
        throw new Error(`Stock changed for ${item.title}. Please try again.`);
      }

      updatedStock.push({
        product: item.product,
        quantity: item.quantity,
      });
    }

    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order: createdOrder,
    });
  } catch (error) {
    console.error("Create Order Error:", error);

    // Roll back stock
    for (const item of updatedStock) {
      try {
        await Product.updateOne(
          { _id: item.product },
          {
            $inc: {
              stockQuantity: item.quantity,
            },
          },
        );
      } catch (rollbackError) {
        console.error("Stock rollback Error:", rollbackError);
      }
    }

    if (createdOrder) {
      try {
        await Order.deleteOne({
          _id: createdOrder._id,
        });
      } catch (deleteError) {
        console.error("Order cleanup Error:", deleteError);
      }
    }

    return res.status(500).json({
      success: false,
      message: error.message.includes("Stock changed")
        ? error.message
        : "Failed to place order",
    });
  }
};

const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    console.error("Get My Orders Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load orders",
    });
  }
};

const getMyOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const order = await Order.findOne({
      _id: id,
      user: req.user._id,
    });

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
    console.error("Get My Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load order",
    });
  }
};

const cancelMyOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { cancelReason } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    if (typeof cancelReason !== "string" || !cancelReason.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a cancellation reason",
      });
    }
    console.log("Cancel Order ID:", id);
    console.log("Logged-in User ID:", req.user._id);

    const checkOrder = await Order.findById(id);

    console.log("Order Found:", !!checkOrder);
    console.log("Order User ID:", checkOrder?.user);
    console.log("Order Status:", checkOrder?.status);
    console.log("Cancellable Statuses:", CANCELLABLE_STATUSES);
    const order = await Order.findOneAndUpdate(
      {
        _id: id,
        user: req.user._id,
        status: {
          $in: CANCELLABLE_STATUSES,
        },
      },
      {
        $set: {
          status: "Cancelled",
          cancelReason: cancelReason.trim(),
          cancelledAt: new Date(),
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!order) {
      const existingOrder = await Order.findOne({
        _id: id,
        user: req.user._id,
      });

      if (!existingOrder) {
        return res.status(404).json({
          success: false,
          message: "Order not found",
        });
      }

      return res.status(400).json({
        success: false,
        message: "This order can no longer be cancelled",
      });
    }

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
      console.error("Stock Restoration Error:", stockError);

      return res.status(500).json({
        success: false,
        message:
          "Order was cancelled, but stock restoration failed. Please contact support.",
        order,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      order,
    });
  } catch (error) {
    console.error("Cancel Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to cancel order",
    });
  }
};

const requestOrderReturn = async (req, res) => {
  try {
    const { id } = req.params;
    const { returnReason } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    if (typeof returnReason !== "string" || !returnReason.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a return reason",
      });
    }

    const order = await Order.findOne({
      _id: id,
      user: req.user._id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }
    if (order.status !== "Delivered" || !order.deliveredAt) {
      return res.status(400).json({
        success: false,
        message: "Only delivered orders can be returned",
      });
    }

    if (order.returnStatus && order.returnStatus !== "Not Requested") {
      return res.status(400).json({
        success: false,
        message: "A return request already exists for this order",
      });
    }

    // Return period: 7 days from delivery
    const sevenDays = 7 * 24 * 60 * 60 * 1000;

    const returnDeadline = new Date(order.deliveredAt.getTime() + sevenDays);

    if (Date.now() > returnDeadline.getTime()) {
      return res.status(400).json({
        success: false,
        message: "The return period for this order has expired",
      });
    }

    // Save return request
    order.returnStatus = "Requested";
    order.returnReason = returnReason.trim();
    order.returnRequestedAt = new Date();

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Return request submitted successfully",
      order,
    });
  } catch (error) {
    console.error("Return Request Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit return request",
    });
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getMyOrderById,
  cancelMyOrder,
  requestOrderReturn,
};
