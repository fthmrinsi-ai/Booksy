const express = require("express");

const {
  getPublicCategories,
} = require("../../controllers/user/categoryController");

const router = express.Router();

router.get("/", getPublicCategories);

module.exports = router;
