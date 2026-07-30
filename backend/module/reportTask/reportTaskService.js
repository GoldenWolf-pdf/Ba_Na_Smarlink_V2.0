const prisma = require('../../config/prisma');

const logActivity = async (userId, action, entityId, beforeData, afterData) => {
  if (!userId) return;
  try {
    await prisma.activityLog.create({
      data: {
        userId,
        action,
        entityName: 'ReportTask',
        entityId,
        beforeData: beforeData ? beforeData : undefined,
        afterData: afterData ? afterData : undefined,
      }
    });
  } catch (error) {
    console.error('Lỗi ghi log:', error);
  }
};

/**
 * ReportTask Service
 */
const crypto = require('crypto');
const { createNotification } = require('../notification/notificationService');
const storageService = require('../../services/storage.service');

const getHamletsByVillage = async (villageId) => {
  return await prisma.hamlet.findMany({
    where: { villageId },
    select: { id: true, code: true, name: true },
    orderBy: { code: 'asc' }
  });
};

const getAllTasks = async (user) => {
  // ADMIN sees all tasks. COMMUNE_OFFICER/COMMUNE_STAFF/HAMLET_OFFICER see only their village tasks.
  // HAMLET_OFFICER cannot see DRAFT tasks (only IN_PROGRESS and beyond).
  const where = { deletedAt: null };

  if (user.role.code !== 'ADMIN') {
    if (user.villageId) {
      where.villageId = user.villageId;
    }
  }

  // HAMLET_OFFICER should not see DRAFT tasks, and only tasks assigned to them
  if (user.role.code === 'HAMLET_OFFICER') {
    where.status = { not: 'DRAFT' };
    if (user.hamletId) {
      where.OR = [
        { assignedHamlets: { none: {} } },
        { assignedHamlets: { some: { id: user.hamletId } } }
      ];
    }
  }

  return await prisma.reportTask.findMany({
    where,
    include: {
      village: { select: { name: true, code: true } },
      createdByUser: { select: { fullName: true, email: true } },
      assignedHamlets: { select: { id: true, name: true, code: true } },
      attachments: true
    },
    orderBy: { createdAt: 'desc' }
  });
};

const getTaskById = async (id, user) => {
  const where = { id, deletedAt: null };

  if (user.role.code !== 'ADMIN') {
    if (user.villageId) {
      where.villageId = user.villageId;
    }
  }

  // HAMLET_OFFICER should not see DRAFT tasks, and only tasks assigned to them
  if (user.role.code === 'HAMLET_OFFICER') {
    where.status = { not: 'DRAFT' };
    if (user.hamletId) {
      where.OR = [
        { assignedHamlets: { none: {} } },
        { assignedHamlets: { some: { id: user.hamletId } } }
      ];
    }
  }

  return await prisma.reportTask.findFirst({
    where,
    include: {
      village: { select: { name: true, code: true } },
      createdByUser: { select: { fullName: true, email: true } },
      assignedHamlets: { select: { id: true, name: true, code: true } },
      attachments: true
    }
  });
};

const createTask = async (data, assignedHamletIds, userId) => {
  const taskData = { ...data };
  if (assignedHamletIds && Array.isArray(assignedHamletIds)) {
    taskData.assignedHamlets = {
      connect: assignedHamletIds.map(id => ({ id }))
    };
  }

  const task = await prisma.reportTask.create({
    data: taskData,
    include: { assignedHamlets: true }
  });
  await logActivity(userId, 'CREATE_REPORT_TASK', task.id, null, task);

  // Only send notifications when task is not DRAFT
  if (data.status !== 'DRAFT') {
    try {
      let targetHamletIds = [];
      if (assignedHamletIds && assignedHamletIds.length > 0) {
        targetHamletIds = assignedHamletIds;
      } else {
        const hamlets = await prisma.hamlet.findMany({ where: { villageId: data.villageId }, select: { id: true } });
        targetHamletIds = hamlets.map(h => h.id);
      }

      if (targetHamletIds.length > 0) {
        const usersToNotify = await prisma.user.findMany({
          where: {
            role: { code: 'HAMLET_OFFICER' },
            hamletId: { in: targetHamletIds },
            deletedAt: null
          }
        });

        for (const u of usersToNotify) {
          await createNotification({
            userId: u.id,
            reportTaskId: task.id,
            type: 'TASK_ASSIGNED',
            channel: 'IN_APP',
            title: 'Nhiệm vụ báo cáo mới',
            content: `Bạn được phân công nhiệm vụ: ${task.title}`
          });
        }
      }
    } catch (error) {
      console.error('Lỗi khi tạo thông báo giao nhiệm vụ:', error);
    }
  }

  return task;
};

const updateTask = async (id, data, assignedHamletIds, userId) => {
  const beforeTask = await prisma.reportTask.findUnique({ where: { id }, include: { assignedHamlets: true } });
  
  const taskData = { ...data };
  if (assignedHamletIds && Array.isArray(assignedHamletIds)) {
    taskData.assignedHamlets = {
      set: assignedHamletIds.map(hid => ({ id: hid }))
    };
  }

  const updatedTask = await prisma.reportTask.update({
    where: { id },
    data: taskData,
    include: { assignedHamlets: true }
  });
  await logActivity(userId, 'UPDATE_REPORT_TASK', id, beforeTask, updatedTask);
  return updatedTask;
};

const softDeleteTask = async (id, userId) => {
  const beforeTask = await prisma.reportTask.findUnique({ where: { id } });
  const updatedTask = await prisma.reportTask.update({
    where: { id },
    data: { deletedAt: new Date() }
  });
  await logActivity(userId, 'DELETE_REPORT_TASK', id, beforeTask, updatedTask);
  return updatedTask;
};

const uploadAttachment = async (taskId, user, file) => {
  const task = await prisma.reportTask.findUnique({ where: { id: taskId } });
  if (!task) throw new Error('Không tìm thấy nhiệm vụ báo cáo.');

  console.log('========== UPLOAD ATTACHMENT ==========');
  console.log(`Task ID: ${task.id}`);
  console.log(`File Name: ${file.originalname}`);
  console.log(`Mime: ${file.mimetype}`);
  console.log(`Size: ${file.size}`);

  let uploadResult;
  try {
    uploadResult = await storageService.uploadFile({
      buffer: file.buffer,
      originalname: file.originalname,
      mimetype: file.mimetype,
      size: file.size
    }, `reports/${new Date().getFullYear()}/${new Date().getMonth() + 1}/tasks/${taskId}`);
    console.log(`========== STORAGE ==========`);
    console.log(`Generated Storage Key: ${uploadResult.storageKey}`);
    console.log(`Upload Success`);
  } catch (err) {
    console.log(`========== R2 ==========`);
    console.log(`Upload Failed`);
    console.log(`Error: ${err.message}`);
    throw err;
  }

  const attachment = await prisma.attachment.create({
    data: {
      reportTaskId: task.id,
      fileName: uploadResult.fileName,
      storageKey: uploadResult.storageKey,
      mimeType: uploadResult.mimeType,
      fileSize: uploadResult.fileSize,
      checksum: uploadResult.checksum,
    }
  });

  await logActivity(user.id, 'UPLOAD_TASK_ATTACHMENT', task.id, null, attachment);
  console.log(`========== DATABASE ==========`);
  console.log(`Attachment Saved: ${attachment.id}`);
  return attachment;
};

const deleteAttachment = async (taskId, attachmentId, user) => {
  const attachment = await prisma.attachment.findFirst({
    where: { id: attachmentId, reportTaskId: taskId }
  });
  if (!attachment) throw new Error('Không tìm thấy tài liệu.');

  // Delete from R2
  await storageService.deleteFile(attachment.storageKey);

  await prisma.attachment.delete({ where: { id: attachmentId } });
  await logActivity(user.id, 'DELETE_TASK_ATTACHMENT', taskId, attachment, null);
};

const getTaskWorkspaceData = async (id, user) => {
  const task = await getTaskById(id, user);
  if (!task) throw new Error('Không tìm thấy nhiệm vụ báo cáo hoặc không có quyền.');

  let targetHamlets = task.assignedHamlets;
  if (!targetHamlets || targetHamlets.length === 0) {
    targetHamlets = await prisma.hamlet.findMany({
      where: { villageId: task.villageId },
      select: { id: true, name: true, code: true }
    });
  }

  const submissions = await prisma.reportSubmission.findMany({
    where: { reportTaskId: id },
    include: {
      aiValidation: true,
      submittedUser: { select: { fullName: true } },
      attachments: true
    }
  });

  const hamletsData = await Promise.all(targetHamlets.map(async (hamlet) => {
    const submission = submissions.find(s => s.hamletId === hamlet.id);
    let formData = null;
    let history = [];

    if (submission) {
      // Load formData from R2
      const dataAttachment = submission.attachments.find(a => a.mimeType === 'application/json' && a.fileName === 'form_data.json');
      if (dataAttachment) {
        try {
          const buffer = await storageService.getFileBuffer(dataAttachment.storageKey);
          formData = JSON.parse(buffer.toString('utf-8'));
        } catch (err) {
          console.error(`Error reading form data for submission ${submission.id}:`, err.message);
        }
      }

      // Load History
      const logs = await prisma.activityLog.findMany({
        where: {
          entityName: 'ReportSubmission',
          entityId: submission.id,
          action: { in: ['SUBMIT_REPORT', 'PROPOSE_EDIT', 'APPROVE'] }
        },
        include: { user: { select: { fullName: true } } },
        orderBy: { createdAt: 'desc' }
      });
      history = logs.map(l => ({
        id: l.id,
        action: l.action,
        user: l.user?.fullName || 'System',
        createdAt: l.createdAt,
        data: l.afterData
      }));
    }

    return {
      hamletId: hamlet.id,
      hamletName: hamlet.name,
      status: submission ? submission.status : 'NOT_SUBMITTED',
      submissionId: submission ? submission.id : null,
      submittedAt: submission ? submission.submittedAt : null,
      submittedBy: submission?.submittedUser?.fullName || null,
      aiValidation: submission ? submission.aiValidation : null,
      formData: formData,
      history: history
    };
  }));

  return { task, hamlets: hamletsData };
};

const reviewSubmission = async (taskId, submissionId, user, actionType, errorType, comment) => {
  if (user.role.code !== 'COMMUNE_OFFICER' && user.role.code !== 'ADMIN') {
    throw new Error('Chỉ Cán bộ xã mới có quyền duyệt báo cáo.');
  }

  const submission = await prisma.reportSubmission.findUnique({
    where: { id: submissionId, reportTaskId: taskId },
    include: { submittedUser: true, reportTask: true, hamlet: true }
  });

  if (!submission) {
    throw new Error('Không tìm thấy báo cáo.');
  }

  let newStatus = submission.status;
  if (actionType === 'APPROVE') {
    newStatus = 'VALID';
  } else if (actionType === 'REJECT') {
    newStatus = 'NEEDS_REVISION';
  }

  const updatedSubmission = await prisma.reportSubmission.update({
    where: { id: submissionId },
    data: { status: newStatus }
  });

  // Log activity
  const afterData = { errorType, comment };
  await logActivity(user.id, actionType === 'APPROVE' ? 'APPROVE' : 'PROPOSE_EDIT', submissionId, null, afterData);

  // Send Notification
  try {
    const actionLabel = actionType === 'APPROVE' ? 'được duyệt' : 'cần chỉnh sửa';
    const content = actionType === 'APPROVE' 
      ? `Báo cáo "${submission.reportTask.title}" của thôn ${submission.hamlet.name} đã được phê duyệt.`
      : `Báo cáo "${submission.reportTask.title}" cần chỉnh sửa.\nLý do: ${errorType} - ${comment}`;

    await createNotification({
      userId: submission.submittedUser.id,
      reportTaskId: taskId,
      type: actionType === 'APPROVE' ? 'REPORT_APPROVED' : 'REPORT_REJECTED',
      channel: 'IN_APP',
      title: `Báo cáo ${actionLabel}`,
      content: content
    });
  } catch (error) {
    console.error('Lỗi khi gửi thông báo duyệt:', error);
  }

  return updatedSubmission;
};

module.exports = {
  getHamletsByVillage,
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  softDeleteTask,
  uploadAttachment,
  deleteAttachment,
  getTaskWorkspaceData,
  reviewSubmission
};
