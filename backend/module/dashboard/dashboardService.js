const prisma = require('../../config/prisma');

const getDashboardData = async (user) => {
  // Determine villageId
  // Admin might not have villageId, but let's assume they want overall stats or stats for a default village.
  // We'll filter by villageId if it exists on user.
  
  const villageFilter = user.villageId ? { villageId: user.villageId } : {};
  const hamletFilter = user.villageId ? { hamlet: { villageId: user.villageId } } : {};

  // 1. KPI Cards
  const totalTasks = await prisma.reportTask.count({
    where: { ...villageFilter, deletedAt: null }
  });

  const completedSubmissions = await prisma.reportSubmission.count({
    where: { ...hamletFilter, status: 'SUBMITTED' }
  });

  const draftSubmissions = await prisma.reportSubmission.count({
    where: { ...hamletFilter, status: 'DRAFT' }
  });

  const overdueTasks = await prisma.reportTask.count({
    where: {
      ...villageFilter,
      deletedAt: null,
      dueDate: { lt: new Date() },
      status: { not: 'COMPLETED' }
    }
  });

  // 2. Tiến độ Nộp báo cáo theo Thôn (Bar Chart)
  // We need all hamlets for this village.
  const hamlets = await prisma.hamlet.findMany({
    where: villageFilter,
    select: { id: true, name: true }
  });

  // Active tasks per village
  const activeTasks = await prisma.reportTask.count({
    where: { ...villageFilter, deletedAt: null, status: { not: 'CANCELLED' } }
  });

  // Submissions per hamlet
  const submissionsGroupByHamlet = await prisma.reportSubmission.groupBy({
    by: ['hamletId'],
    where: { ...hamletFilter, status: 'SUBMITTED' },
    _count: { id: true }
  });

  const submissionData = hamlets.map(hamlet => {
    const stat = submissionsGroupByHamlet.find(s => s.hamletId === hamlet.id);
    return {
      name: hamlet.name,
      total: activeTasks,
      submitted: stat ? stat._count.id : 0
    };
  });

  // 3. Xu hướng Báo cáo (Line Chart)
  // We'll get all submitted reports and group them by month in JS since Prisma groupBy on dates is complex across different DBs.
  const allSubmissions = await prisma.reportSubmission.findMany({
    where: { ...hamletFilter, status: 'SUBMITTED', submittedAt: { not: null } },
    select: { submittedAt: true }
  });

  const monthsMap = {
    0: 'T1', 1: 'T2', 2: 'T3', 3: 'T4', 4: 'T5', 5: 'T6',
    6: 'T7', 7: 'T8', 8: 'T9', 9: 'T10', 10: 'T11', 11: 'T12'
  };

  const trendMap = {};
  allSubmissions.forEach(sub => {
    const m = sub.submittedAt.getMonth(); // 0-11
    const key = monthsMap[m];
    trendMap[key] = (trendMap[key] || 0) + 1;
  });

  const trendData = Object.keys(monthsMap).map(k => ({
    month: monthsMap[k],
    value: trendMap[monthsMap[k]] || 0
  })).filter(t => t.value > 0 || ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].includes(t.month));
  // Keep some default months for visual even if 0

  return {
    kpis: {
      totalTasks,
      completedSubmissions,
      draftSubmissions,
      overdueTasks
    },
    submissionData,
    trendData
  };
};

module.exports = {
  getDashboardData
};
