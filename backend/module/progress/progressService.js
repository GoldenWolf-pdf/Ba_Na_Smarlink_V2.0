const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

function formatDateStr(date) {
  if (!date) return '';
  const d = new Date(date);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

function parseDateStr(str) {
  if (!str) return new Date(0);
  const parts = str.split('/');
  if (parts.length === 3) {
    return new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
  }
  return new Date(str);
}

exports.getProgressBoard = async (user) => {
  const whereTask = {};
  
  // Filter task by user's village if applicable
  if (user.role.code === 'HAMLET_LEADER' && user.villageId) {
     whereTask.villageId = user.villageId;
  } else if (user.role.code === 'VILLAGE_LEADER' && user.villageId) {
     whereTask.villageId = user.villageId;
  }
  
  // We may only want ACTIVE tasks (not CANCELLED), but to be safe let's get DRAFT, IN_PROGRESS, COMPLETED, OVERDUE
  whereTask.status = {
    in: ['DRAFT', 'IN_PROGRESS', 'COMPLETED', 'OVERDUE']
  };

  const tasks = await prisma.reportTask.findMany({
    where: whereTask,
    include: {
      village: {
        include: {
          hamlets: true
        }
      },
      reportSubmissions: {
        include: {
          aiValidation: true
        }
      }
    }
  });

  const cards = [];

  tasks.forEach(task => {
    // Expected submissions are from all hamlets in the task's village
    const hamlets = task.village ? task.village.hamlets : [];

    hamlets.forEach(hamlet => {
      // If user is HAMLET_LEADER, only show their own hamlet
      if (user.role.code === 'HAMLET_LEADER' && user.hamletId !== hamlet.id) {
        return;
      }

      const submission = task.reportSubmissions.find(s => s.hamletId === hamlet.id);
      
      let status = 'not-started';
      let pct = 0;
      let submittedDate = '';
      let score = null;
      
      if (submission) {
        if (['DRAFT', 'NEEDS_REVISION', 'OVERDUE'].includes(submission.status)) {
          status = 'in-progress';
          pct = 50;
        } else if (submission.status === 'SUBMITTED') {
          status = 'submitted';
          pct = 100;
          submittedDate = formatDateStr(submission.submittedAt);
        } else if (submission.status === 'VALID') {
          status = 'approved';
          pct = 100;
          submittedDate = formatDateStr(submission.submittedAt);
        }
        
        // Include AI score if available, otherwise null
        if (submission.aiValidation && submission.aiValidation.score !== null) {
          score = submission.aiValidation.score;
        }
      }

      cards.push({
        id: `${task.id}-${hamlet.id}`,
        hamletId: hamlet.id,
        hamletName: hamlet.name,
        taskId: task.id,
        taskTitle: task.title,
        deadline: formatDateStr(task.dueDate),
        submitted: submittedDate,
        score: score,
        pct: pct,
        status: status,
      });
    });
  });

  // Sort: closest deadline first, then hamlet name
  cards.sort((a, b) => {
    const dateA = parseDateStr(a.deadline);
    const dateB = parseDateStr(b.deadline);
    if (dateA.getTime() !== dateB.getTime()) {
      return dateA.getTime() - dateB.getTime();
    }
    return a.hamletName.localeCompare(b.hamletName);
  });

  return cards;
};
