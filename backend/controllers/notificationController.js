import Notification from "../models/Notification.js";
import User from "../models/User.js";

// @desc    Get user notifications with pagination and filtering
// @route   GET /api/notifications
// @access  Private
const getNotifications = async (req, res) => {
  try {
    const userId = req.user._id;
    const { 
      page = 1, 
      limit = 20, 
      type, 
      isRead, 
      priority,
      startDate,
      endDate 
    } = req.query;

    // Build filter object
    const filter = { recipient: userId };
    
    if (type) filter.type = type;
    if (isRead !== undefined) filter.isRead = isRead === 'true';
    if (priority) filter.priority = priority;
    
    // Date range filter
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Get notifications with populated references
    const notifications = await Notification.find(filter)
      .populate("sender", "name email profileImageUrl")
      .populate("relatedTask", "title status priority")
      .populate("relatedUser", "name email profileImageUrl")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Get total count for pagination
    const totalCount = await Notification.countDocuments(filter);
    const totalPages = Math.ceil(totalCount / parseInt(limit));

    // Get unread count
    const unreadCount = await Notification.countDocuments({
      recipient: userId,
      isRead: false
    });

    res.json({
      notifications,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalCount,
        hasNextPage: parseInt(page) < totalPages,
        hasPrevPage: parseInt(page) > 1
      },
      unreadCount
    });
  } catch (error) {
    console.error("Error fetching notifications:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get notification by ID
// @route   GET /api/notifications/:id
// @access  Private
const getNotificationById = async (req, res) => {
  try {
    const userId = req.user._id;
    const notificationId = req.params.id;

    const notification = await Notification.findOne({
      _id: notificationId,
      recipient: userId
    })
      .populate("sender", "name email profileImageUrl")
      .populate("relatedTask", "title status priority description")
      .populate("relatedUser", "name email profileImageUrl");

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    res.json(notification);
  } catch (error) {
    console.error("Error fetching notification:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Create a new notification (internal use)
// @route   POST /api/notifications
// @access  Private
const createNotification = async (req, res) => {
  try {
    const {
      recipient,
      sender,
      type,
      title,
      message,
      priority = "MEDIUM",
      relatedTask,
      relatedUser,
      metadata = {},
      actions = [],
      expiresAt
    } = req.body;

    // Validate required fields
    if (!recipient || !type || !title || !message) {
      return res.status(400).json({ 
        message: "Missing required fields: recipient, type, title, message" 
      });
    }

    // Create notification using the static method (respects user preferences)
    const notification = await Notification.createNotification({
      recipient,
      sender: sender || req.user._id,
      type,
      title,
      message,
      priority,
      relatedTask,
      relatedUser,
      metadata,
      actions,
      expiresAt
    });

    if (!notification) {
      return res.json({ 
        message: "Notification not created due to user preferences",
        created: false 
      });
    }

    // Populate the created notification
    await notification.populate("sender", "name email profileImageUrl");
    await notification.populate("relatedTask", "title status priority");
    await notification.populate("relatedUser", "name email profileImageUrl");

    res.status(201).json({
      message: "Notification created successfully",
      notification,
      created: true
    });
  } catch (error) {
    console.error("Error creating notification:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
const markAsRead = async (req, res) => {
  try {
    const userId = req.user._id;
    const notificationId = req.params.id;

    const notification = await Notification.findOne({
      _id: notificationId,
      recipient: userId
    });

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    await notification.markAsRead();

    res.json({ 
      message: "Notification marked as read",
      notification 
    });
  } catch (error) {
    console.error("Error marking notification as read:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Mark notification as unread
// @route   PUT /api/notifications/:id/unread
// @access  Private
const markAsUnread = async (req, res) => {
  try {
    const userId = req.user._id;
    const notificationId = req.params.id;

    const notification = await Notification.findOne({
      _id: notificationId,
      recipient: userId
    });

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    await notification.markAsUnread();

    res.json({ 
      message: "Notification marked as unread",
      notification 
    });
  } catch (error) {
    console.error("Error marking notification as unread:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/mark-all-read
// @access  Private
const markAllAsRead = async (req, res) => {
  try {
    const userId = req.user._id;

    const result = await Notification.updateMany(
      { recipient: userId, isRead: false },
      { isRead: true }
    );

    res.json({ 
      message: "All notifications marked as read",
      modifiedCount: result.modifiedCount
    });
  } catch (error) {
    console.error("Error marking all notifications as read:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Delete notification
// @route   DELETE /api/notifications/:id
// @access  Private
const deleteNotification = async (req, res) => {
  try {
    const userId = req.user._id;
    const notificationId = req.params.id;

    const notification = await Notification.findOneAndDelete({
      _id: notificationId,
      recipient: userId
    });

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    res.json({ message: "Notification deleted successfully" });
  } catch (error) {
    console.error("Error deleting notification:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Delete all read notifications
// @route   DELETE /api/notifications/clear-read
// @access  Private
const clearReadNotifications = async (req, res) => {
  try {
    const userId = req.user._id;

    const result = await Notification.deleteMany({
      recipient: userId,
      isRead: true
    });

    res.json({ 
      message: "Read notifications cleared successfully",
      deletedCount: result.deletedCount
    });
  } catch (error) {
    console.error("Error clearing read notifications:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get notification statistics
// @route   GET /api/notifications/stats
// @access  Private
const getNotificationStats = async (req, res) => {
  try {
    const userId = req.user._id;

    const stats = await Notification.aggregate([
      { $match: { recipient: userId } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          unread: { $sum: { $cond: [{ $eq: ["$isRead", false] }, 1, 0] } },
          byType: {
            $push: {
              type: "$type",
              isRead: "$isRead"
            }
          }
        }
      }
    ]);

    const result = stats[0] || { total: 0, unread: 0, byType: [] };
    
    // Count by type
    const typeCounts = {};
    result.byType.forEach(item => {
      if (!typeCounts[item.type]) {
        typeCounts[item.type] = { total: 0, unread: 0 };
      }
      typeCounts[item.type].total++;
      if (!item.isRead) {
        typeCounts[item.type].unread++;
      }
    });

    res.json({
      total: result.total,
      unread: result.unread,
      read: result.total - result.unread,
      byType: typeCounts
    });
  } catch (error) {
    console.error("Error fetching notification stats:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Create subtask submission notification
// @route   POST /api/notifications/subtask-submission
// @access  Private
const createSubtaskSubmissionNotification = async (req, res) => {
  try {
    const { taskId, subtaskIndex, subtaskText, hasEvidence, evidenceCount } = req.body;
    const submitterId = req.user._id;

    // Get task details
    const Task = (await import("../models/Task.js")).default;
    const task = await Task.findById(taskId).populate('assignedTo', 'name email');

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    // Create subtask object for notification
    const subtask = {
      text: subtaskText,
      evidence: hasEvidence ? Array(evidenceCount).fill({}) : []
    };

    // Use notification service
    const NotificationService = (await import("../utils/notificationService.js")).default;
    await NotificationService.createSubtaskSubmissionNotification(task, subtask, submitterId, subtaskIndex);

    res.json({ message: "Subtask submission notifications sent successfully" });
  } catch (error) {
    console.error("Error creating subtask submission notification:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Create subtask confirmation notification
// @route   POST /api/notifications/subtask-confirmation
// @access  Private
const createSubtaskConfirmationNotification = async (req, res) => {
  try {
    const { taskId, subtaskIndex, subtaskText, originalSubmitterId } = req.body;
    const confirmerId = req.user._id;

    // Get task details
    const Task = (await import("../models/Task.js")).default;
    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    // Create subtask object for notification
    const subtask = { text: subtaskText };

    // Use notification service
    const NotificationService = (await import("../utils/notificationService.js")).default;
    await NotificationService.createSubtaskConfirmationNotification(
      task, subtask, confirmerId, originalSubmitterId, subtaskIndex
    );

    res.json({ message: "Subtask confirmation notification sent successfully" });
  } catch (error) {
    console.error("Error creating subtask confirmation notification:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Create subtask rejection notification
// @route   POST /api/notifications/subtask-rejection
// @access  Private
const createSubtaskRejectionNotification = async (req, res) => {
  try {
    const { taskId, subtaskIndex, subtaskText, originalSubmitterId, reason } = req.body;
    const rejecterId = req.user._id;

    // Get task details
    const Task = (await import("../models/Task.js")).default;
    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    // Create subtask object for notification
    const subtask = { text: subtaskText };

    // Use notification service
    const NotificationService = (await import("../utils/notificationService.js")).default;
    await NotificationService.createSubtaskRejectionNotification(
      task, subtask, rejecterId, originalSubmitterId, subtaskIndex, reason
    );

    res.json({ message: "Subtask rejection notification sent successfully" });
  } catch (error) {
    console.error("Error creating subtask rejection notification:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export {
  getNotifications,
  getNotificationById,
  createNotification,
  markAsRead,
  markAsUnread,
  markAllAsRead,
  deleteNotification,
  clearReadNotifications,
  getNotificationStats,
  createSubtaskSubmissionNotification,
  createSubtaskConfirmationNotification,
  createSubtaskRejectionNotification
};
