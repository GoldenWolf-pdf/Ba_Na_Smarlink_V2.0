const progressService = require('./progressService');

exports.getProgressBoard = async (req, res) => {
  try {
    const user = req.user;
    const cards = await progressService.getProgressBoard(user);
    res.status(200).json(cards);
  } catch (error) {
    console.error('Lỗi khi lấy dữ liệu tiến độ:', error);
    res.status(500).json({ message: 'Lỗi server khi lấy dữ liệu tiến độ' });
  }
};
