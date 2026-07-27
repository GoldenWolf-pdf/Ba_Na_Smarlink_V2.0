const dashboardService = require('./dashboardService');

const getDashboardStats = async (req, res) => {
  try {
    const data = await dashboardService.getDashboardData(req.user);
    res.status(200).json(data);
  } catch (error) {
    console.error('Lỗi khi lấy dữ liệu Dashboard:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
};

module.exports = {
  getDashboardStats
};
