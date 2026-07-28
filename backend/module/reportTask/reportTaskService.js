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
  // ADMIN sees all tasks. COMMUNE_OFFICER/HAMLET_OFFICER see only their village tasks.
  // HAMLET_OFFICER cannot see DRAFT tasks (only IN_PROGRESS and beyond).
  const where = { deletedAt: null };

  if (user.role.code !== 'ADMIN') {
    if (user.villageId) {
      where.villageId = user.villageId;
    }
  }

  // HAMLET_OFFICER should not see DRAFT tasks
  if (user.role.code === 'HAMLET_OFFICER') {
    where.status = { not: 'DRAFT' };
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
            type: 'TASK_ASSIGNED',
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

module.exports = {
  getHamletsByVillage,
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  softDeleteTask,
  uploadAttachment,
  deleteAttachment
};
