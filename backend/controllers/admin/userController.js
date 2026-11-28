const User = require("../../models/User");
const Order = require("../../models/Order");
// GET ALL USERS
const getUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const skip = (page - 1) * limit;

    const users = await User.find()
      .select("-password -verificationOTP -resetOTP")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalUsers = await User.countDocuments();

    const totalPages = Math.ceil(totalUsers / limit);

    res.json({
      success: true,
      users,
      pagination: {
        currentPage: page,
        totalPages,
        totalUsers,
        usersPerPage: limit,
      },
    });
  } catch (error) {
    console.error("Get Users Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to load users",
    });
  }
};
const getUserDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id).select(
      "-password -verificationOTP -verificationOTPExpires -resetOTP -resetOTPExpires -changePasswordOTP -changePasswordOTPExpires -pendingPasswordHash -emailChangeOTP -emailChangeOTPExpires",
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    const orders = await Order.find({ user: id }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      user,
      orders,
      totalOrders: orders.length,
    });
  } catch (error) {
    console.error("Get User Details Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to load customer details",
    });
  }
};

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    await User.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    console.error("Delete User Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete user",
    });
  }
};

// BLOCK / UNBLOCK USER

const toggleUserBlock = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Toggle block status
    user.isBlocked = !user.isBlocked;

    // If user is blocked, invalidate existing sessions
    if (user.isBlocked) {
      user.isActive = false;
      user.tokenVersion += 1;
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: user.isBlocked
        ? "User blocked successfully"
        : "User unblocked successfully",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        contact: user.contact,
        isActive: user.isActive,
        isBlocked: user.isBlocked,
      },
    });
  } catch (error) {
    console.error("Toggle User Block Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update user block status",
    });
  }
};

module.exports = {
  getUsers,
  deleteUser,
  toggleUserBlock,
  getUserDetails,
};
