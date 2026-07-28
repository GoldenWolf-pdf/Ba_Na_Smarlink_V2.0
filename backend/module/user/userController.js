const userService = require('./userService');

const getAllUsers = async (req, res) => {
  try {
    const roleCode = req.user.role.code;
    const villageId = req.user.villageId;
    
    const users = await userService.getAllUsers(roleCode, villageId);
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getAllUsers
};
