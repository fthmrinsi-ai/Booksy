const Category = require("../../models/Category");
const getPublicCategories = async (req, res) => {
  try {
    const categories = await Category.find({
      isActive: true,
      isDeleted: false,
    })
      .select("name description coverImage heroImage")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      categories,
    });
  } catch (error) {
    console.error("Get Public Categories Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch categories",
    });
  }
};
module.exports = {
  getPublicCategories,
};
