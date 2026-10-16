const Product = require("../../models/Product");

// ========================================
// GET INVENTORY
// ========================================

const getInventory = async (req, res) => {
  try {
    const products = await Product.find({
      isDeleted: false,
    }).sort({
      createdAt: -1,
    });

    const inventory = products.map((product) => ({
      _id: product._id,
      title: product.title,
      author: product.author,
      isbn: product.isbn,
      category: product.category,
      stockQuantity: product.stockQuantity || 0,
      isActive: product.isActive,
      images: product.images || [],
    }));

    const totalProducts = inventory.length;

    const lowStockProducts = inventory.filter(
      (product) => product.stockQuantity > 0 && product.stockQuantity <= 10,
    ).length;

    const outOfStockProducts = inventory.filter(
      (product) => product.stockQuantity <= 0,
    ).length;

    res.status(200).json({
      success: true,
      inventory,
      summary: {
        totalProducts,
        lowStockProducts,
        outOfStockProducts,
      },
    });
  } catch (error) {
    console.error("Get Inventory Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch inventory",
    });
  }
};

// ========================================
// UPDATE STOCK
// ========================================

const updateStock = async (req, res) => {
  try {
    const { id } = req.params;

    const { adjustmentType, quantity, reason, notes } = req.body;

    const product = await Product.findOne({
      _id: id,
      isDeleted: false,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const adjustmentQuantity = Number(quantity);

    if (!Number.isInteger(adjustmentQuantity) || adjustmentQuantity <= 0) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive whole number",
      });
    }

    if (!["add", "remove", "set"].includes(adjustmentType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid adjustment type",
      });
    }

    const currentStock = Number(product.stockQuantity) || 0;

    let newStock = currentStock;

    // ADD
    if (adjustmentType === "add") {
      newStock = currentStock + adjustmentQuantity;
    }

    // REMOVE
    if (adjustmentType === "remove") {
      if (adjustmentQuantity > currentStock) {
        return res.status(400).json({
          success: false,
          message: "Cannot remove more stock than available",
        });
      }

      newStock = currentStock - adjustmentQuantity;
    }

    // SET
    if (adjustmentType === "set") {
      newStock = adjustmentQuantity;
    }

    product.stockQuantity = newStock;

    // Automatically activate product when stock becomes available
    if (newStock > 0) {
      product.isActive = true;
    }

    await product.save();

    res.status(200).json({
      success: true,
      message: "Stock updated successfully",
      product: {
        _id: product._id,
        title: product.title,
        stockQuantity: product.stockQuantity,
        isActive: product.isActive,
      },
      adjustment: {
        type: adjustmentType,
        quantity: adjustmentQuantity,
        reason: reason || "",
        notes: notes || "",
      },
    });
  } catch (error) {
    console.error("Update Stock Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update stock",
    });
  }
};

module.exports = {
  getInventory,
  updateStock,
};
