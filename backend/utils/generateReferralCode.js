const crypto = require("crypto");
const User = require("../models/User");

const generateReferralCode = async () => {
  let referralCode;
  let exists = true;

  while (exists) {
    referralCode = `BOOKSY-${crypto
      .randomBytes(4)
      .toString("hex")
      .toUpperCase()}`;

    exists = await User.exists({ referralCode });
  }

  return referralCode;
};

module.exports = generateReferralCode;
