const mongoose = require("mongoose");
const Order = require("../../models/Order");
const Product = require("../../models/Product");

// CREATE ORDER
const createOrder = async (req, res) => {
  let createdOrder = null;
  const updatedStock = [];

  try {
    const { items, shippingAddress, paymentMethod = "COD" } = req.body;

    // Validate items
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty",
      });
    }

    // Validate shipping address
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

    // Only COD is supported by this controller
    if (paymentMethod !== "COD") {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method",
      });
    }

    // Combine duplicate product IDs to validate total quantity correctly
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

    // Fetch products and calculate prices from the database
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
          ? `http://localhost:5000${productImage}`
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

    // Calculate final totals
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

    // Save the order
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

    // Reduce stock with an atomic condition.
    // Restore previously reduced stock if any update fails.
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
        for (const updatedItem of updatedStock) {
          await Product.updateOne(
            { _id: updatedItem.product },
            {
              $inc: {
                stockQuantity: updatedItem.quantity,
              },
            },
          );
        }

        updatedStock.length = 0;

        await Order.deleteOne({ _id: createdOrder._id });
        createdOrder = null;

        return res.status(409).json({
          success: false,
          message: `Stock changed for ${item.title}. Please try again.`,
        });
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

    // Attempt cleanup if an error occurs after saving the order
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
        await Order.deleteOne({ _id: createdOrder._id });
      } catch (deleteError) {
        console.error("Order cleanup Error:", deleteError);
      }
    }

    return res.status(500).json({
      success: false,
      message: "Failed to place order",
    });
  }
};

// GET MY ORDERS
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

// GET MY SINGLE ORDER
const getMyOrderById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const order = await Order.findOne({
      _id: req.params.id,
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

module.exports = {
  createOrder,
  getMyOrders,
  getMyOrderById,
};
