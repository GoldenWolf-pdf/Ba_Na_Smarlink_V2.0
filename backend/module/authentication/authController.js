const bcrypt = require('bcrypt');
const prisma = require('../../config/prisma');
const { generateToken } = require('../../utils/jwt');

/**
 * POST /api/auth/login
 * Đăng nhập bằng email + password.
 * Trả về access token và thông tin user.
 */
async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    // Tìm user theo email, include role để lấy thông tin phân quyền
    const user = await prisma.user.findUnique({
      where: { email: email },
      include: {
        role: true,
        village: true,
        hamlet: true
      }
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // Kiểm tra tài khoản đã bị xóa mềm
    if (user.deletedAt) {
      return res.status(401).json({ error: 'Account has been deleted.' });
    }

    // Kiểm tra trạng thái tài khoản
    if (user.status !== 'ACTIVE') {
      return res.status(403).json({ error: 'Account is not active. Current status: ' + user.status });
    }

    // So sánh password với hash
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // Tạo JWT token
    const token = generateToken({
      id: user.id,
      email: user.email,
      roleCode: user.role.code
    });

    // Trả response (không bao gồm passwordHash)
    return res.json({
      message: 'Login successful.',
      token: token,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        status: user.status,
        role: {
          id: user.role.id,
          code: user.role.code,
          name: user.role.name
        },
        village: user.village ? {
          id: user.village.id,
          code: user.village.code,
          name: user.village.name
        } : null,
        hamlet: user.hamlet ? {
          id: user.hamlet.id,
          code: user.hamlet.code,
          name: user.hamlet.name
        } : null
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  }
}

/**
 * POST /api/auth/logout
 * Đăng xuất (stateless JWT - chỉ trả success response).
 * Requires: authenticate middleware.
 */
async function logout(req, res) {
  try {
    return res.json({ message: 'Logout successful.' });
  } catch (err) {
    console.error('Logout error:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  }
}

/**
 * GET /api/auth/me
 * Lấy thông tin user hiện tại từ token.
 * Requires: authenticate middleware.
 */
async function getMe(req, res) {
  try {
    const user = req.user;

    return res.json({
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        status: user.status,
        role: {
          id: user.role.id,
          code: user.role.code,
          name: user.role.name
        },
        village: user.village ? {
          id: user.village.id,
          code: user.village.code,
          name: user.village.name
        } : null,
        hamlet: user.hamlet ? {
          id: user.hamlet.id,
          code: user.hamlet.code,
          name: user.hamlet.name
        } : null
      }
    });
  } catch (err) {
    console.error('GetMe error:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  }
}

module.exports = {
  login,
  logout,
  getMe
};
