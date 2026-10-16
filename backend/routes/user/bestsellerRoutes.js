const express = require("express");
const {
  getBestsellers,
} = require("../../controllers/user/bestsellerController");

const router = express.Router();

router.get("/bestsellers", getBestsellers);

module.exports = router;
