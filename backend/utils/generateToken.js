const jwt = require("jsonwebtoken");

const generateToken = (id, role, tokenVersion) => {
  return jwt.sign(
    {
      id,
      role,
      tokenVersion,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d",
    }
  );
};

module.exports = generateToken;