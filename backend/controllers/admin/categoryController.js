const Category = require("../../models/Category");
const Product = require("../../models/Product");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const saveCategoryImage = (file) => {
  if (!file) return null;

  const uploadDir = path.join(__dirname, "../../uploads/categories");

  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const extension = path.extname(file.originalname);

  const fileName = `${Date.now()}-${crypto
    .randomBytes(6)
    .toString("hex")}${extension}`;

  const filePath = path.join(uploadDir, fileName);

  fs.writeFileSync(filePath, file.buffer);

  return `/uploads/categories/${fileName}`;
};

// GET ALL CATEGORIES

const getCategories = async (req, res) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.max(Number(req.query.limit) || 5, 1);
    const search = req.query.search?.trim() || "";

    const query = {
      isDeleted: false,
    };

    if (search) {
      query.name = {
        $regex: search,
        $options: "i",
      };
    }

    const totalCategories = await Category.countDocuments(query);

    const categories = await Category.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    // Calculate product count for every category
    const categoriesWithCount = await Promise.all(
      categories.map(async (category) => {
        const productCount = await Product.countDocuments({
          category: {
            $regex: `^${category.name.trim()}$`,
            $options: "i",
          },
          isDeleted: { $ne: true },
        });
        return {
          ...category,
          productCount,
        };
      }),
    );

    res.status(200).json({
      success: true,
      categories: categoriesWithCount,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalCategories / limit),
        totalCategories,
        limit,
      },
    });
  } catch (error) {
    console.error("Get Categories Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch categories",
    });
  }
};

// GET SINGLE CATEGORY
const getCategoryById = async (req, res) => {
  try {
    const category = await Category.findOne({
      _id: req.params.id,
      isDeleted: false,
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    const productCount = await Product.countDocuments({
      category: category.name,
      isDeleted: false,
    });

    res.status(200).json({
      success: true,
      category: {
        ...category.toObject(),
        productCount,
      },
    });
  } catch (error) {
    console.error("Get Category Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch category",
    });
  }
};
// CREATE CATEGORY
const createCategory = async (req, res) => {
  try {
    const { name, description, isActive } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Category name is required",
      });
    }

    const categoryName = name.trim();

    // Check duplicate category names (case-insensitive)
    const existingCategory = await Category.findOne({
      name: {
        $regex: `^${categoryName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
        $options: "i",
      },
      isDeleted: false,
    });

    if (existingCategory) {
      return res.status(409).json({
        success: false,
        message: "Category already exists. Please use a different name.",
      });
    }

    // Save category images
    const coverImage = saveCategoryImage(req.files?.categoryImage?.[0]);
    const heroImage = saveCategoryImage(req.files?.heroImage?.[0]);

    const category = await Category.create({
      name: categoryName,
      description: description?.trim() || "",
      coverImage: coverImage || "",
      heroImage: heroImage || "",
      isActive: isActive !== undefined ? isActive : true,
      isDeleted: false,
    });

    return res.status(201).json({
      success: true,
      message: "Category created successfully",
      category,
    });
  } catch (error) {
    console.error("Create Category Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create category",
    });
  }
};
// UPDATE CATEGORY
const updateCategory = async (req, res) => {
  try {
    const category = await Category.findOne({
      _id: req.params.id,
      isDeleted: false,
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    const { name, description, icon, isActive } = req.body;

    if (name !== undefined) {
      const trimmedName = name.trim();

      if (!trimmedName) {
        return res.status(400).json({
          success: false,
          message: "Category name is required",
        });
      }

      const duplicate = await Category.findOne({
        name: trimmedName,
        _id: { $ne: category._id },
        isDeleted: false,
      });

      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: "Category already exists",
        });
      }

      category.name = trimmedName;
    }

    if (description !== undefined) {
      category.description = description.trim();
    }

    if (icon !== undefined) {
      category.icon = icon;
    }

    // Update cover image
    const newCoverImage = saveCategoryImage(req.files?.categoryImage?.[0]);

    if (newCoverImage) {
      category.coverImage = newCoverImage;
    }

    // Update hero image
    const newHeroImage = saveCategoryImage(req.files?.heroImage?.[0]);

    if (newHeroImage) {
      category.heroImage = newHeroImage;
    }

    if (isActive !== undefined) {
      category.isActive = isActive;
    }

    await category.save();

    res.status(200).json({
      success: true,
      message: "Category updated successfully",
      category,
    });
  } catch (error) {
    console.error("Update Category Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update category",
    });
  }
};

// DELETE CATEGORY
const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findOne({
      _id: req.params.id,
      isDeleted: false,
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    // Soft delete all products belonging to this category
    await Product.updateMany(
      {
        category: category.name,
        isDeleted: false,
      },
      {
        $set: {
          isDeleted: true,
          isActive: false,
        },
      },
    );

    // Soft delete category
    category.isDeleted = true;
    category.isActive = false;

    await category.save();

    return res.status(200).json({
      success: true,
      message: "Category and its products deleted successfully",
    });
  } catch (error) {
    console.error("Delete Category Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete category",
    });
  }
};

module.exports = {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};
