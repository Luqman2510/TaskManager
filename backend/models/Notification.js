import mongoose from "mongoose";

const NotificationSchema = new mongoose.Schema(
  {
    // Core notification fields
    recipient: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User", 
      required: true,
      index: true // Index for faster queries
    },
    sender: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User", 
      default: null // Can be null for system notifications
    },
    
    // Notification content
    type: { 
      type: String, 
      required: true,
      enum: [
        // Task-related notifications
        "TASK_ASSIGNED",
        "TASK_COMPLETED",
        "TASK_UPDATED",
        "TASK_DELETED",
        "TASK_OVERDUE",
        "TASK_DUE_SOON",
        "TASK_COMMENT_ADDED",

        // Subtask collaboration notifications
        "SUBTASK_SUBMITTED",
        "SUBTASK_CONFIRMED",
        "SUBTASK_REJECTED",
        "SUBTASK_EVIDENCE_ADDED",
        
        // Social notifications
        "FRIEND_REQUEST_SENT",
        "FRIEND_REQUEST_ACCEPTED",
        "FRIEND_REQUEST_DECLINED",
        
        // Gamification notifications
        "BADGE_EARNED",
        "LEVEL_UP",
        "MISSION_COMPLETED",
        "XP_GAINED",
        
        // System notifications
        "SYSTEM_ANNOUNCEMENT",
        "MAINTENANCE_NOTICE",
        "WELCOME_MESSAGE"
      ]
    },
    title: { 
      type: String, 
      required: true,
      maxlength: 100
    },
    message: { 
      type: String, 
      required: true,
      maxlength: 500
    },
    
    // Status and metadata
    isRead: { 
      type: Boolean, 
      default: false,
      index: true // Index for filtering read/unread
    },
    priority: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH", "URGENT"],
      default: "MEDIUM"
    },
    
    // Related entities (optional references)
    relatedTask: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "Task", 
      default: null 
    },
    relatedUser: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User", 
      default: null 
    },
    
    // Additional data (flexible field for extra info)
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    
    // Action buttons (for interactive notifications)
    actions: [{
      label: { type: String, required: true },
      action: { type: String, required: true }, // e.g., "ACCEPT_FRIEND", "VIEW_TASK"
      style: { 
        type: String, 
        enum: ["PRIMARY", "SECONDARY", "DANGER"], 
        default: "PRIMARY" 
      }
    }],
    
    // Delivery tracking
    deliveryStatus: {
      inApp: { 
        delivered: { type: Boolean, default: false },
        deliveredAt: { type: Date, default: null }
      },
      email: { 
        delivered: { type: Boolean, default: false },
        deliveredAt: { type: Date, default: null }
      },
      push: { 
        delivered: { type: Boolean, default: false },
        deliveredAt: { type: Date, default: null }
      }
    },
    
    // Auto-deletion (for temporary notifications)
    expiresAt: { 
      type: Date, 
      default: null 
    }
  },
  { 
    timestamps: true,
    // Automatically delete expired notifications
    expireAfterSeconds: 0
  }
);

// Compound indexes for efficient queries
NotificationSchema.index({ recipient: 1, createdAt: -1 }); // Latest notifications first
NotificationSchema.index({ recipient: 1, isRead: 1 }); // Filter by read status
NotificationSchema.index({ recipient: 1, type: 1 }); // Filter by type
NotificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL index

// Virtual for formatted creation time
NotificationSchema.virtual('timeAgo').get(function() {
  const now = new Date();
  const diff = now - this.createdAt;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return this.createdAt.toLocaleDateString();
});

// Static method to create notification with user preferences check
NotificationSchema.statics.createNotification = async function(notificationData) {
  try {
    const { recipient, type } = notificationData;
    
    // Get user's notification preferences
    const User = mongoose.model('User');
    const user = await User.findById(recipient);
    
    if (!user) {
      throw new Error('Recipient user not found');
    }
    
    // Check if user wants this type of notification
    const typeMapping = {
      'TASK_ASSIGNED': 'taskAssigned',
      'TASK_COMPLETED': 'taskCompleted',
      'TASK_OVERDUE': 'taskOverdue',
      'TASK_DUE_SOON': 'taskDueSoon',
      'FRIEND_REQUEST_SENT': 'friendRequest',
      'FRIEND_REQUEST_ACCEPTED': 'friendRequestAccepted',
      'BADGE_EARNED': 'badgeEarned',
      'LEVEL_UP': 'levelUp',
      'MISSION_COMPLETED': 'badgeEarned', // Use same preference as badges
      'XP_GAINED': 'badgeEarned', // Use same preference as badges
      'SYSTEM_ANNOUNCEMENT': 'systemAnnouncement',
      // Subtask collaboration notifications
      'SUBTASK_SUBMITTED': 'taskAssigned', // Use task assigned preference
      'SUBTASK_CONFIRMED': 'taskCompleted', // Use task completed preference
      'SUBTASK_REJECTED': 'taskAssigned', // Use task assigned preference
      'SUBTASK_EVIDENCE_ADDED': 'taskAssigned' // Use task assigned preference
    };
    
    const prefKey = typeMapping[type];
    const userPrefs = user.notificationPreferences?.[prefKey];
    
    // Only create in-app notification if user has it enabled
    if (!userPrefs?.inApp) {
      console.log(`Skipping notification for user ${recipient} - in-app notifications disabled for ${type}`);
      return null;
    }
    
    // Create the notification
    const notification = new this(notificationData);
    await notification.save();
    
    // Mark as delivered for in-app
    notification.deliveryStatus.inApp.delivered = true;
    notification.deliveryStatus.inApp.deliveredAt = new Date();
    await notification.save();
    
    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
};

// Instance method to mark as read
NotificationSchema.methods.markAsRead = async function() {
  this.isRead = true;
  return await this.save();
};

// Instance method to mark as unread
NotificationSchema.methods.markAsUnread = async function() {
  this.isRead = false;
  return await this.save();
};

const Notification = mongoose.model("Notification", NotificationSchema);

export default Notification;
