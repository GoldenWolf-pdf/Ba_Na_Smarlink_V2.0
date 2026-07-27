const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;

/**
 * Tạo Access Token từ payload.
 * @param {object} payload - Dữ liệu cần encode (thường là { id, email, roleCode }).
 * @returns {string} JWT token string.
 */
function generateToken(payload) {
  if (!JWT_SECRET) {
    throw new Error('JWT_SECRET is not defined in environment variables.');
  }
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' });
}

/**
 * Verify và decode JWT token.
 * @param {string} token - JWT token string.
 * @returns {object} Decoded payload.
 * @throws {Error} Nếu token không hợp lệ hoặc hết hạn.
 */
function verifyToken(token) {
  if (!JWT_SECRET) {
    throw new Error('JWT_SECRET is not defined in environment variables.');
  }
  return jwt.verify(token, JWT_SECRET);
}

module.exports = {
  generateToken,
  verifyToken
};
