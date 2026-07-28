const prisma = require('../config/prisma');
const { verifyToken } = require('../utils/jwt');

/**
 * Middleware xác thực JWT token.
 * Đọc token từ header Authorization: Bearer <token>
 * Verify token, query user từ DB, gắn vào req.user
 */
async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    const decoded = verifyToken(token);

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      include: {
        role: true,
        village: true,
        hamlet: true
      }
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid token. User not found.' });
    }

    if (user.status !== 'ACTIVE') {
      return res.status(403).json({ error: 'Account is not active.' });
    }

    if (user.deletedAt) {
      return res.status(401).json({ error: 'Account has been deleted.' });
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token has expired.' });
    }
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token.' });
    }
    return res.status(500).json({ error: 'Internal server error.' });
  }
}

/**
 * Middleware phân quyền RBAC.
 * Kiểm tra req.user.role.code có nằm trong danh sách roles cho phép.
 * @param  {...string} allowedRoles - Danh sách role codes được phép truy cập.
 * @returns {Function} Express middleware function.
 *
 * Ví dụ:
 *   authorize('ADMIN')
 *   authorize('ADMIN', 'COMMUNE_OFFICER')
 *   authorize('COMMUNE_OFFICER', 'HAMLET_OFFICER')
 */
function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(403).json({ error: 'Access denied. No role information.' });
    }

    if (!allowedRoles.includes(req.user.role.code)) {
      return res.status(403).json({ error: 'Access denied. Insufficient permissions.' });
    }

    next();
  };
}

module.exports = {
  authenticate,
  authorize
};
