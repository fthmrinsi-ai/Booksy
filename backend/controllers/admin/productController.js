const Product = require("../../models/Product");
const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

// Upload folder
const uploadDir = path.join(__dirname, "../../uploads/products");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// CREATE PRODUCT

const createProduct = async (req, res) => {
  try {
    const {
      title,
      author,
      isbn,
      category,
      description,
      price,
      discount,
      stockQuantity,
      publisher,
      language,
      pages,
      publicationDate,
      edition,
    } = req.body;

    // Required fields
    if (
      !title ||
      !author ||
      !isbn ||
      !category ||
      !description ||
      price === undefined ||
      stockQuantity === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields",
      });
    }

    // Check ISBN
    const existingProduct = await Product.findOne({
      isbn,
      isDeleted: false,
    });

    if (existingProduct) {
      return res.status(409).json({
        success: false,
        message: "A product with this ISBN already exists",
      });
    }
    // Minimum 3 images
    if (!req.files || req.files.length < 3) {
      return res.status(400).json({
        success: false,
        message: "Minimum 3 images are required",
      });
    }

    const imagePaths = [];

    // Process images
    for (const file of req.files) {
      const fileName = `${Date.now()}-${Math.round(Math.random() * 1e9)}.webp`;

      const outputPath = path.join(uploadDir, fileName);
      await sharp(file.buffer)
        .resize(800, 1100, {
          fit: "contain",
          background: {
            r: 255,
            g: 255,
            b: 255,
            alpha: 1,
          },
        })
        .webp({ quality: 85 })
        .toFile(outputPath);
      imagePaths.push(`/uploads/products/${fileName}`);
    }

    // Create new product
    const product = await Product.create({
      title,
      author,
      isbn,
      category,
      description,
      price,
      discount: discount || 0,
      stockQuantity,
      publisher: publisher || "",
      language: language || "English",
      pages: pages || 0,
      publicationDate: publicationDate || null,
      edition: edition || "",
      images: imagePaths,
      isActive: Number(stockQuantity) > 0,
      isDeleted: false,
    });

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    console.error("Create Product Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create product",
    });
  }
};

// GET ALL PRODUCTS
const getProducts = async (req, res) => {
  try {
    const products = await Product.find({
      isDeleted: false,
    }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      products,
    });
  } catch (error) {
    console.error("Get Products Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch products",
    });
  }
};

// GET SINGLE PRODUCT

const getProductById = async (req, res) => {
  try {
    const product = await Product.findOne({
      _id: req.params.id,
      isDeleted: false,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    console.error("Get Product Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch product",
    });
  }
};

// UPDATE PRODUCT

const updateProduct = async (req, res) => {
  try {
    // Find product
    const product = await Product.findOne({
      _id: req.params.id,
      isDeleted: false,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const {
      title,
      author,
      isbn,
      category,
      description,
      price,
      discount,
      stockQuantity,
      publisher,
      language,
      pages,
      publicationDate,
      edition,
      existingImages,
    } = req.body;

    // CHECK DUPLICATE ISBN

    if (isbn && isbn !== product.isbn) {
      const duplicateProduct = await Product.findOne({
        isbn,
        _id: {
          $ne: product._id,
        },
        isDeleted: false,
      });

      if (duplicateProduct) {
        return res.status(409).json({
          success: false,
          message: "A product with this ISBN already exists",
        });
      }
    }

    // PRODUCT DATA
    const updateData = {
      title,
      author,
      isbn,
      category,
      description,
      price,
      discount: discount || 0,
      stockQuantity,
      publisher: publisher || "",
      language: language || "English",
      pages: pages || 0,
      publicationDate: publicationDate || null,
      edition: edition || "",
    };

    // EXISTING IMAGES

    let remainingImages = product.images || [];

    if (existingImages !== undefined) {
      try {
        remainingImages = JSON.parse(existingImages);

        if (!Array.isArray(remainingImages)) {
          remainingImages = [];
        }
      } catch (error) {
        remainingImages = product.images || [];
      }
    }

    // NEW IMAGES
    const newImagePaths = [];

    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const fileName = `${Date.now()}-${Math.round(
          Math.random() * 1e9,
        )}.webp`;

        const outputPath = path.join(uploadDir, fileName);

        await sharp(file.buffer)
          .resize(800, 1100, {
            fit: "contain",
            background: {
              r: 255,
              g: 255,
              b: 255,
              alpha: 1,
            },
          })
          .webp({
            quality: 85,
          })
          .toFile(outputPath);

        newImagePaths.push(`/uploads/products/${fileName}`);
      }
    }
    const finalImages = [...remainingImages, ...newImagePaths];

    // Minimum 3 images
    if (finalImages.length < 3) {
      return res.status(400).json({
        success: false,
        message: "Minimum 3 images are required",
      });
    }

    updateData.images = finalImages;

    // UPDATE DATABASE
    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product: updatedProduct,
    });
  } catch (error) {
    console.error("Update Product Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update product",
    });
  }
};

// DELETE PRODUCT

const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      {
        isDeleted: true,
        isActive: false,
      },
      {
        returnDocument: "after",
      },
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Delete Product Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete product",
    });
  }
};

// =====================================================
// EXPORT
// =====================================================
module.exports = {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};
