const mongoose = require("mongoose");
const Address = require("../../models/Address");

// GET: Fetch logged-in user's addresses
const getAddresses = async (req, res) => {
  try {
    const addresses = await Address.find({ user: req.user._id }).sort({
      isDefault: -1,
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      addresses,
    });
  } catch (error) {
    console.error("Get Addresses Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load addresses",
    });
  }
};

// POST: Add an address
const createAddress = async (req, res) => {
  try {
    const {
      label,
      fullName,
      phone,
      address,
      city,
      state,
      zip,
      country,
      isDefault,
    } = req.body;

    if (
      !fullName?.trim() ||
      !phone?.trim() ||
      !address?.trim() ||
      !city?.trim() ||
      !state?.trim() ||
      !zip?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all required address fields",
      });
    }

    const existingCount = await Address.countDocuments({
      user: req.user._id,
    });

    const makeDefault = Boolean(isDefault) || existingCount === 0;

    if (makeDefault) {
      await Address.updateMany(
        { user: req.user._id, isDefault: true },
        { $set: { isDefault: false } },
      );
    }

    const newAddress = await Address.create({
      user: req.user._id,
      label: label || "Home",
      fullName,
      phone,
      address,
      city,
      state,
      zip,
      country: country || "India",
      isDefault: makeDefault,
    });

    return res.status(201).json({
      success: true,
      message: "Address added successfully",
      address: newAddress,
    });
  } catch (error) {
    console.error("Create Address Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to add address",
    });
  }
};

// PUT: Update an address
const updateAddress = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid address ID",
      });
    }

    const addressDoc = await Address.findOne({
      _id: id,
      user: req.user._id,
    });

    if (!addressDoc) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }

    const allowedFields = [
      "label",
      "fullName",
      "phone",
      "address",
      "city",
      "state",
      "zip",
      "country",
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        addressDoc[field] = req.body[field];
      }
    }

    if (req.body.isDefault === true) {
      await Address.updateMany(
        {
          user: req.user._id,
          _id: { $ne: addressDoc._id },
          isDefault: true,
        },
        { $set: { isDefault: false } },
      );

      addressDoc.isDefault = true;
    } else if (req.body.isDefault === false && addressDoc.isDefault) {
      // Keep one default address when other addresses exist.
      const replacement = await Address.findOne({
        user: req.user._id,
        _id: { $ne: addressDoc._id },
      }).sort({ createdAt: -1 });

      if (replacement) {
        replacement.isDefault = true;
        await replacement.save();
      }

      addressDoc.isDefault = false;
    }

    await addressDoc.save();

    return res.status(200).json({
      success: true,
      message: "Address updated successfully",
      address: addressDoc,
    });
  } catch (error) {
    console.error("Update Address Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update address",
    });
  }
};

// DELETE: Delete an address
const deleteAddress = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid address ID",
      });
    }

    const addressDoc = await Address.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });

    if (!addressDoc) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }

    if (addressDoc.isDefault) {
      const nextAddress = await Address.findOne({
        user: req.user._id,
      }).sort({ createdAt: -1 });

      if (nextAddress) {
        nextAddress.isDefault = true;
        await nextAddress.save();
      }
    }

    return res.status(200).json({
      success: true,
      message: "Address deleted successfully",
    });
  } catch (error) {
    console.error("Delete Address Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to delete address",
    });
  }
};

module.exports = {
  getAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
};
