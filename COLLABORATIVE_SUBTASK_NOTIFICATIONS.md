# 🔔 Collaborative Subtask Notification System

## 📋 Overview
The collaborative subtask system now includes comprehensive notifications to keep all team members informed about subtask submissions, confirmations, and rejections.

---

## 🎯 Notification Types

### **1. SUBTASK_SUBMITTED**
**Triggered when:** A user submits a subtask for peer review in a collaborative task
**Recipients:** All other collaborators on the task
**Priority:** HIGH
**Content:**
- Title: "Subtask Submitted for Review"
- Message: "[User] submitted subtask '[Subtask Text]' in '[Task Title]' and needs your confirmation"
- Actions: "Review & Confirm", "Reject"

### **2. SUBTASK_CONFIRMED**
**Triggered when:** A peer confirms a submitted subtask
**Recipients:** Original submitter
**Priority:** MEDIUM
**Content:**
- Title: "Subtask Confirmed! ✅"
- Message: "[Confirmer] confirmed your subtask '[Subtask Text]' in '[Task Title]'"
- Actions: "View Task"

### **3. SUBTASK_REJECTED**
**Triggered when:** A peer rejects a submitted subtask
**Recipients:** Original submitter
**Priority:** HIGH
**Content:**
- Title: "Subtask Needs Revision ❌"
- Message: "[Rejector] rejected your subtask '[Subtask Text]' in '[Task Title]' - [Reason]"
- Actions: "Revise & Resubmit"

### **4. SUBTASK_EVIDENCE_ADDED**
**Triggered when:** Evidence is added to a collaborative subtask
**Recipients:** All other collaborators on the task
**Priority:** LOW
**Content:**
- Title: "Evidence Added to Subtask 📎"
- Message: "[User] added [Count] evidence file(s) to subtask '[Subtask Text]' in '[Task Title]'"
- Actions: "View Evidence"

---

## 🔄 Notification Flow

### **Submission Flow:**
```
1. User A submits subtask with/without evidence
   ↓
2. System tracks submission (submittedBy, submittedAt, isPendingConfirmation)
   ↓
3. SUBTASK_SUBMITTED notifications sent to User B, C, D...
   ↓
4. Collaborators receive in-app notifications
   ↓
5. Email notifications sent (if enabled in preferences)
```

### **Confirmation Flow:**
```
1. User B clicks "Confirm" on pending subtask
   ↓
2. Subtask marked as completed
   ↓
3. SUBTASK_CONFIRMED notification sent to User A (original submitter)
   ↓
4. User A receives confirmation notification
   ↓
5. Subtask officially completed
```

### **Rejection Flow:**
```
1. User B clicks "Reject" on pending subtask
   ↓
2. Subtask returned to pending state
   ↓
3. SUBTASK_REJECTED notification sent to User A (original submitter)
   ↓
4. User A receives rejection notification with reason
   ↓
5. User A can revise and resubmit
```

---

## 🛠️ Technical Implementation

### **Backend API Endpoints:**
```javascript
POST /api/notifications/subtask-submission
POST /api/notifications/subtask-confirmation
POST /api/notifications/subtask-rejection
```

### **Database Schema Updates:**
```javascript
// Enhanced todoSchema
{
  // ... existing fields ...
  
  // Collaborative submission tracking
  submittedBy: ObjectId,           // Who submitted the subtask
  submittedAt: Date,               // When it was submitted
  isPendingConfirmation: Boolean,  // Waiting for peer confirmation
  
  // Evidence attachments
  evidence: [{
    name: String,
    url: String,
    size: Number,
    type: String,
    uploadedBy: ObjectId,
    uploadedAt: Date
  }]
}
```

### **Notification Metadata:**
```javascript
{
  subtaskText: String,      // The subtask content
  subtaskIndex: Number,     // Position in todoChecklist
  taskTitle: String,        // Parent task title
  submittedBy: String,      // Submitter name
  confirmedBy: String,      // Confirmer name (for confirmations)
  rejectedBy: String,       // Rejector name (for rejections)
  hasEvidence: Boolean,     // Whether evidence was attached
  evidenceCount: Number,    // Number of evidence files
  reason: String           // Rejection reason (for rejections)
}
```

---

## 🎨 UI Integration

### **Notification Display:**
- **Bell Icon**: Shows unread count including subtask notifications
- **Notification Panel**: Lists all notifications with appropriate icons
- **Action Buttons**: Direct links to view tasks and take actions
- **Real-time Updates**: Notifications appear immediately

### **Visual Indicators:**
- **🔔 Submission**: Yellow/amber notification with high priority
- **✅ Confirmation**: Green notification with success styling
- **❌ Rejection**: Red notification with warning styling
- **📎 Evidence**: Blue notification with attachment icon

### **Notification Actions:**
- **"Review & Confirm"**: Opens task details page
- **"View Task"**: Navigates to task view
- **"Revise & Resubmit"**: Opens task for editing
- **"View Evidence"**: Shows evidence attachments

---

## 📧 Email Integration

### **Email Notifications:**
- Sent based on user notification preferences
- Uses existing Gmail SMTP configuration
- Includes task details and direct links
- Professional email templates

### **Email Content:**
```
Subject: Subtask Submitted for Review - [Task Title]

Hi [Recipient Name],

[Submitter Name] has submitted a subtask for your review:

Task: [Task Title]
Subtask: [Subtask Text]
Evidence: [Yes/No - Count files]
Submitted: [Date/Time]

Please review and confirm or reject this submission.

[View Task Button]

Best regards,
Task Manager Pro
```

---

## 🧪 Testing Scenarios

### **Test Case 1: Basic Submission**
1. Create collaborative task (assign to 2+ users)
2. User A submits subtask without evidence
3. Verify User B receives SUBTASK_SUBMITTED notification
4. Check notification content and actions

### **Test Case 2: Evidence Submission**
1. User A submits subtask with files/links
2. Verify notification includes evidence count
3. Check evidence display in notification
4. Test evidence viewing functionality

### **Test Case 3: Confirmation Flow**
1. User B confirms submitted subtask
2. Verify User A receives SUBTASK_CONFIRMED notification
3. Check subtask marked as completed
4. Verify notification content

### **Test Case 4: Rejection Flow**
1. User B rejects submitted subtask
2. Verify User A receives SUBTASK_REJECTED notification
3. Check subtask returned to pending state
4. Test resubmission capability

### **Test Case 5: Multiple Collaborators**
1. Create task with 3+ users
2. User A submits subtask
3. Verify all other users receive notifications
4. Test multiple confirmations/rejections

---

## 🔧 Configuration

### **Notification Preferences:**
- Subtask notifications use existing task notification preferences
- `SUBTASK_SUBMITTED` → `taskAssigned` preference
- `SUBTASK_CONFIRMED` → `taskCompleted` preference
- `SUBTASK_REJECTED` → `taskAssigned` preference

### **Priority Levels:**
- **HIGH**: Submissions and rejections (require action)
- **MEDIUM**: Confirmations (informational)
- **LOW**: Evidence additions (optional viewing)

---

## 🚀 Benefits

### **For Team Collaboration:**
- ✅ **Real-time Awareness**: Everyone knows when subtasks are submitted
- ✅ **Clear Accountability**: Track who submitted and who confirmed
- ✅ **Quality Assurance**: Peer review process with notifications
- ✅ **Audit Trail**: Complete history of submissions and confirmations

### **For Project Management:**
- ✅ **Progress Tracking**: Monitor subtask completion in real-time
- ✅ **Bottleneck Identification**: See where confirmations are pending
- ✅ **Quality Metrics**: Track rejection rates and revision cycles
- ✅ **Team Performance**: Analyze response times and collaboration patterns

### **For User Experience:**
- ✅ **Immediate Feedback**: Know when actions are needed
- ✅ **Context Awareness**: Rich notifications with task details
- ✅ **Action-Oriented**: Direct links to take required actions
- ✅ **Multi-Channel**: In-app and email notifications

The collaborative subtask notification system creates a seamless, real-time collaboration experience that keeps all team members informed and engaged in the task completion process! 🎉
