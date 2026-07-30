const prisma = require('../../config/prisma');
const crypto = require('crypto');
const { createNotification } = require('../notification/notificationService');
const storageService = require('../../services/storage.service');

/**
 * Log activity for submissions
 */
const logActivity = async (userId, action, entityId, beforeData, afterData) => {
  if (!userId) return;
  try {
    await prisma.activityLog.create({
      data: {
        userId,
        action,
        entityName: 'ReportSubmission',
        entityId,
        beforeData: beforeData ? beforeData : undefined,
        afterData: afterData ? afterData : undefined,
      }
    });
  } catch (error) {
    console.error('Error logging activity:', error);
  }
};

/**
 * Get available ReportTasks for a Hamlet (or Village for Commune Staff)
 */
const getAvailableTasks = async (user) => {
  const where = {
    deletedAt: null,
  };

  if (user.role.code === 'HAMLET_OFFICER' && user.villageId) {
    where.villageId = user.villageId;
    where.status = { not: 'CANCELLED' };
    if (user.hamletId) {
      where.OR = [
        { assignedHamlets: { none: {} } },
        { assignedHamlets: { some: { id: user.hamletId } } }
      ];
    }
    // HAMLET_OFFICER should not see DRAFT tasks
    where.status = { notIn: ['CANCELLED', 'DRAFT'] };
  } else if (user.role.code === 'COMMUNE_OFFICER' && user.villageId) {
    where.villageId = user.villageId;
  }
  // Admin gets all

  return await prisma.reportTask.findMany({
    where,
    include: {
      attachments: true,
      assignedHamlets: { select: { id: true, name: true, code: true } },
      createdByUser: { select: { fullName: true } }
    },
    orderBy: { createdAt: 'desc' }
  });
};

/**
 * Get or create a ReportSubmission for a specific task and hamlet
 */
const getOrCreateSubmission = async (taskId, user) => {
  if (user.role.code !== 'HAMLET_OFFICER') {
    throw new Error('Only Hamlet Officers can open and create submissions for their hamlet.');
  }
  
  if (!user.hamletId) {
    throw new Error('User does not have an assigned Hamlet.');
  }

  const task = await prisma.reportTask.findUnique({ 
    where: { id: taskId, deletedAt: null },
    include: { attachments: true, assignedHamlets: true }
  });
  if (!task) {
    throw new Error('ReportTask not found or deleted.');
  }

  // Check if Hamlet is assigned to this task (if task has specific hamlets)
  if (task.assignedHamlets && task.assignedHamlets.length > 0) {
    const isAssigned = task.assignedHamlets.some(h => h.id === user.hamletId);
    if (!isAssigned) {
      throw new Error('Bạn không được phân công nhiệm vụ này.');
    }
  }

  // Find existing
  let submission = await prisma.reportSubmission.findUnique({
    where: {
      reportTaskId_hamletId: {
        reportTaskId: taskId,
        hamletId: user.hamletId
      }
    },
    include: {
      attachments: true
    }
  });

  if (!submission) {
    // Create new DRAFT
    submission = await prisma.reportSubmission.create({
      data: {
        reportTaskId: taskId,
        hamletId: user.hamletId,
        submittedBy: user.id,
        status: 'DRAFT'
      },
      include: {
        attachments: true
      }
    });
    await logActivity(user.id, 'OPEN_SUBMISSION', submission.id, null, submission);
  }

  // Load the current fields data from R2 (not local filesystem)
  let formData = null;
  const dataAttachment = submission.attachments.find(a => a.mimeType === 'application/json' && a.fileName === 'form_data.json');
  if (dataAttachment) {
    try {
      const buffer = await storageService.getFileBuffer(dataAttachment.storageKey);
      formData = JSON.parse(buffer.toString('utf-8'));
    } catch (err) {
      console.error('Error reading form data from R2:', err.message);
    }
  }

  return { submission, formData, task };
};

/**
 * Save draft or submit
 */
const saveSubmission = async (taskId, user, formData, submit) => {
  if (user.role.code !== 'HAMLET_OFFICER') {
    throw new Error('Only Hamlet Officers can submit.');
  }
  if (!user.hamletId) {
    throw new Error('User does not have an assigned Hamlet.');
  }

  // Check if ReportTask exists and is not soft deleted
  const task = await prisma.reportTask.findUnique({
    where: { id: taskId }
  });
  
  if (!task || task.deletedAt) {
    throw new Error('Nhiệm vụ không tồn tại hoặc đã bị xóa.');
  }

  let submission = await prisma.reportSubmission.findUnique({
    where: {
      reportTaskId_hamletId: {
        reportTaskId: taskId,
        hamletId: user.hamletId
      }
    },
    include: { attachments: true }
  });

  if (!submission) {
    // Nếu chưa tồn tại -> Create Submission
    submission = await prisma.reportSubmission.create({
      data: {
        reportTaskId: taskId,
        hamletId: user.hamletId,
        submittedBy: user.id,
        status: 'DRAFT'
      },
      include: {
        attachments: true
      }
    });
  }

  if (submission.status === 'SUBMITTED' && submit) {
    throw new Error('Báo cáo đã được nộp.');
  }

  // Validation hợp lệ (khi Nộp báo cáo)
  if (submit) {
    if (!formData || !Array.isArray(formData)) {
      throw new Error('Dữ liệu báo cáo không hợp lệ.');
    }
    for (const field of formData) {
      const valStr = field.value !== null && field.value !== undefined ? String(field.value) : '';
      if (field.required && valStr.trim() === '') {
        throw new Error(`Trường bắt buộc "${field.name}" chưa được điền.`);
      }
    }
  }

  const newStatus = submit ? 'SUBMITTED' : 'DRAFT';
  const submittedAt = submit ? new Date() : submission.submittedAt;

  // Save the JSON form data as an Attachment to R2
  const jsonContent = JSON.stringify(formData, null, 2);
  const buffer = Buffer.from(jsonContent, 'utf-8');
  const fileName = 'form_data.json';
  
  let dataAttachment = submission.attachments.find(a => a.fileName === fileName && a.mimeType === 'application/json');
  
  const uploadResult = await storageService.uploadFile({
    buffer: buffer,
    originalname: fileName,
    mimetype: 'application/json',
    size: buffer.length
  }, `reports/${new Date().getFullYear()}/${new Date().getMonth() + 1}/submissions/${submission.id}`);

  // Update attachment record
  if (!dataAttachment) {
    await prisma.attachment.create({
      data: {
        reportSubmissionId: submission.id,
        fileName: uploadResult.fileName,
        storageKey: uploadResult.storageKey,
        mimeType: uploadResult.mimeType,
        fileSize: uploadResult.fileSize,
        checksum: uploadResult.checksum,
      }
    });
  } else {
    await prisma.attachment.update({
      where: { id: dataAttachment.id },
      data: {
        fileSize: uploadResult.fileSize,
        checksum: uploadResult.checksum,
        storageKey: uploadResult.storageKey,
      }
    });
  }

  // Update Submission
  const updatedSubmission = await prisma.reportSubmission.update({
    where: { id: submission.id },
    data: {
      status: newStatus,
      submittedAt
    }
  });

  const action = submit ? 'SUBMIT_REPORT' : 'SAVE_DRAFT';
  await logActivity(user.id, action, submission.id, submission, updatedSubmission);

  if (submit) {
    try {
      // Find Commune Officers in the same village
      const usersToNotify = await prisma.user.findMany({
        where: {
          villageId: user.villageId,
          role: { code: { in: ['COMMUNE_OFFICER', 'COMMUNE_STAFF'] } },
          deletedAt: null
        }
      });
      for (const u of usersToNotify) {
        await createNotification({
          userId: u.id,
          reportTaskId: task.id,
          type: 'REPORT_SUBMITTED',
          channel: 'IN_APP',
          title: 'Báo cáo mới được nộp',
          content: `Thôn của bạn vừa nộp báo cáo cho nhiệm vụ: ${task.title}`
        });
      }
    } catch (error) {
      console.error('Lỗi khi tạo thông báo nộp báo cáo:', error);
    }
  }

  return updatedSubmission;
};

const uploadAttachment = async (taskId, user, file) => {
  if (user.role.code !== 'HAMLET_OFFICER') {
    throw new Error('Chỉ Cán bộ thôn mới có thể tải lên tài liệu.');
  }
  
  if (!user.hamletId) {
    throw new Error('Tài khoản chưa được phân công Thôn.');
  }

  // Get or Create Submission (since upload can happen before explicit save draft)
  let submission = await prisma.reportSubmission.findUnique({
    where: { reportTaskId_hamletId: { reportTaskId: taskId, hamletId: user.hamletId } }
  });

  if (!submission) {
    submission = await prisma.reportSubmission.create({
      data: {
        reportTaskId: taskId,
        hamletId: user.hamletId,
        submittedBy: user.id,
        status: 'DRAFT'
      }
    });
  }

  // Upload to R2 using storageService
  const uploadResult = await storageService.uploadFile({
    buffer: file.buffer,
    originalname: file.originalname,
    mimetype: file.mimetype,
    size: file.size
  }, `reports/${new Date().getFullYear()}/${new Date().getMonth() + 1}/submissions/${submission.id}`);

  const attachment = await prisma.attachment.create({
    data: {
      reportSubmissionId: submission.id,
      fileName: uploadResult.fileName,
      storageKey: uploadResult.storageKey,
      mimeType: uploadResult.mimeType,
      fileSize: uploadResult.fileSize,
      checksum: uploadResult.checksum,
    }
  });

  await logActivity(user.id, 'UPLOAD_ATTACHMENT', submission.id, null, attachment);

  return attachment;
};

const deleteAttachment = async (taskId, attachmentId, user) => {
  if (user.role.code !== 'HAMLET_OFFICER') {
    throw new Error('Không có quyền xóa tài liệu.');
  }

  const submission = await prisma.reportSubmission.findUnique({
    where: { reportTaskId_hamletId: { reportTaskId: taskId, hamletId: user.hamletId } }
  });

  if (!submission) throw new Error('Không tìm thấy báo cáo.');

  const attachment = await prisma.attachment.findFirst({
    where: { id: attachmentId, reportSubmissionId: submission.id }
  });

  if (!attachment) throw new Error('Không tìm thấy tài liệu.');

  // Delete from R2
  await storageService.deleteFile(attachment.storageKey);

  await prisma.attachment.delete({ where: { id: attachmentId } });

  await logActivity(user.id, 'DELETE_ATTACHMENT', submission.id, attachment, null);
};

module.exports = {
  getAvailableTasks,
  getOrCreateSubmission,
  saveSubmission,
  uploadAttachment,
  deleteAttachment
};
