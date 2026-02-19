import express from "express";
import { protect } from "../middlewares/authMiddleware.js";
import {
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
} from "../controllers/notificationController.js";
import EmailService from "../services/emailService.js";
import { verifyEmailConfig } from "../config/emailConfig.js";

const router = express.Router();

// All routes are protected (require authentication)
router.use(protect);

// Notification CRUD routes
router.get("/", getNotifications); // GET /api/notifications - Get user notifications with pagination/filtering
router.get("/stats", getNotificationStats); // GET /api/notifications/stats - Get notification statistics
router.get("/:id", getNotificationById); // GET /api/notifications/:id - Get specific notification
router.post("/", createNotification); // POST /api/notifications - Create notification (internal use)

// Notification management routes
router.put("/:id/read", markAsRead); // PUT /api/notifications/:id/read - Mark as read
router.put("/:id/unread", markAsUnread); // PUT /api/notifications/:id/unread - Mark as unread
router.put("/mark-all-read", markAllAsRead); // PUT /api/notifications/mark-all-read - Mark all as read

// Notification cleanup routes
router.delete("/:id", deleteNotification); // DELETE /api/notifications/:id - Delete specific notification
router.delete("/clear-read", clearReadNotifications); // DELETE /api/notifications/clear-read - Clear all read notifications

// Collaborative subtask notification routes
router.post("/subtask-submission", createSubtaskSubmissionNotification); // POST /api/notifications/subtask-submission
router.post("/subtask-confirmation", createSubtaskConfirmationNotification); // POST /api/notifications/subtask-confirmation
router.post("/subtask-rejection", createSubtaskRejectionNotification); // POST /api/notifications/subtask-rejection

// Test endpoint to create sample notifications (development only)
router.post("/test", async (req, res) => {
  try {
    const userId = req.user._id;

    // Create a sample notification using the controller function
    const mockReq = {
      body: {
        recipient: userId,
        type: "SYSTEM_ANNOUNCEMENT",
        title: "Welcome to Notifications!",
        message: "Your notification system is now active and working perfectly.",
        priority: "MEDIUM"
      },
      user: req.user
    };

    await createNotification(mockReq, res);
  } catch (error) {
    if (!res.headersSent) {
      res.status(500).json({ message: "Error creating test notification", error: error.message });
    }
  }
});

// Email configuration verification endpoint
router.get("/email/verify", protect, async (req, res) => {
  try {
    console.log("🔍 Email verification endpoint called");
    console.log("👤 User:", req.user?.name || 'Unknown');

    const isConfigured = await verifyEmailConfig();

    console.log("📧 Email configured:", isConfigured);

    res.json({
      configured: isConfigured,
      message: isConfigured ? "Email configuration is valid" : "Email configuration needs setup"
    });
  } catch (error) {
    console.error("❌ Email verification endpoint error:", error);
    res.status(500).json({ message: "Error verifying email configuration", error: error.message });
  }
});

// Test email endpoint
router.post("/email/test", protect, async (req, res) => {
  try {
    const { email } = req.body;
    const recipientEmail = email || req.user.email;

    if (!recipientEmail) {
      return res.status(400).json({ message: "Email address is required" });
    }

    const result = await EmailService.sendTestEmail(recipientEmail, req.user.name);

    if (result.success) {
      res.json({
        message: "Test email sent successfully",
        messageId: result.messageId,
        sentTo: recipientEmail
      });
    } else {
      res.status(500).json({
        message: "Failed to send test email",
        error: result.error
      });
    }
  } catch (error) {
    res.status(500).json({ message: "Error sending test email", error: error.message });
  }
});

export default router;
