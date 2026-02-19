# Task Manager Database Schema Diagram

## 📊 Database Overview
**Database Type:** MongoDB (NoSQL)  
**Total Collections:** 6 main collections + 2 embedded schemas  
**Primary Use:** Task management with collaboration ranking and gamification

---

## 🗂️ Complete Database Schema

### **1. USERS Collection**
```
┌─────────────────────────────────────────────────────────────┐
│                           USERS                             │
├─────────────────────────────────────────────────────────────┤
│ _id: ObjectId (Primary Key)                                 │
│ name: String (required)                                     │
│ email: String (required, unique)                           │
│ password: String (required, hashed)                        │
│ profileImageUrl: String (nullable)                         │
│ role: String (enum: ["member"], default: "member")         │
│ team: ObjectId → Teams._id (nullable)                      │
│ friends: [ObjectId] → Users._id                            │
│                                                             │
│ // Task References (for performance)                       │
│ createdTasks: [ObjectId] → Tasks._id                       │
│ assignedTasks: [ObjectId] → Tasks._id                      │
│                                                             │
│ // Gamification System                                     │
│ gamification: {                                            │
│   level: Number (default: 1)                              │
│   xp: Number (default: 0)                                 │
│   totalXP: Number (default: 0)                            │
│   badges: [Number] (badge IDs)                            │
│   completedMissions: [Number] (mission IDs)               │
│   streak: Number (default: 0)                             │
│   lastActivityDate: Date                                   │
│ }                                                          │
│                                                             │
│ // Notification Preferences                                │
│ notificationPreferences: {                                 │
│   taskAssigned: { inApp: Boolean, email: Boolean }        │
│   taskCompleted: { inApp: Boolean, email: Boolean }       │
│   friendRequest: { inApp: Boolean, email: Boolean }       │
│   badgeEarned: { inApp: Boolean, email: Boolean }         │
│   levelUp: { inApp: Boolean, email: Boolean }             │
│   missionCompleted: { inApp: Boolean, email: Boolean }    │
│   xpGained: { inApp: Boolean, email: Boolean }            │
│ }                                                          │
│                                                             │
│ createdAt: Date (auto)                                     │
│ updatedAt: Date (auto)                                     │
└─────────────────────────────────────────────────────────────┘
```

### **2. TASKS Collection**
```
┌─────────────────────────────────────────────────────────────┐
│                           TASKS                             │
├─────────────────────────────────────────────────────────────┤
│ _id: ObjectId (Primary Key)                                 │
│ title: String (required)                                    │
│ description: String                                         │
│ priority: String (enum: ["Low", "Medium", "High"])         │
│ status: String (enum: ["Pending", "In Progress", "Completed"]) │
│ dueDate: Date (required)                                    │
│ assignedTo: [ObjectId] → Users._id                         │
│ createdBy: ObjectId → Users._id                            │
│ attachments: [Mixed] (flexible schema)                     │
│ progress: Number (0-100, default: 0)                       │
│                                                             │
│ // Collaboration Ranking Fields                            │
│ assignedAt: Date (when task was assigned)                  │
│ acceptedAt: Date (when assignee accepted)                  │
│ startedAt: Date (when work began)                          │
│ completedAt: Date (when task completed)                    │
│ lastResponseAt: Date (last assignee response)              │
│                                                             │
│ // Embedded Todo Checklist                                 │
│ todoChecklist: [TodoSchema] {                              │
│   text: String (required)                                  │
│   completed: Boolean (default: false)                      │
│   completedBy: ObjectId → Users._id                        │
│   completedAt: Date                                         │
│   status: String (enum: ["pending", "in_progress", "completed"]) │
│   startedBy: ObjectId → Users._id                          │
│   startedAt: Date                                           │
│   assignedTo: ObjectId → Users._id                         │
│   estimatedHours: Number (default: 1)                      │
│   actualHours: Number                                       │
│   comments: [{                                              │
│     user: ObjectId → Users._id                             │
│     text: String                                            │
│     timestamp: Date (default: now)                         │
│   }]                                                        │
│   needsVerification: Boolean (default: false)              │
│   verifiedBy: ObjectId → Users._id                         │
│   verifiedAt: Date                                          │
│ }                                                           │
│                                                             │
│ createdAt: Date (auto)                                     │
│ updatedAt: Date (auto)                                     │
└─────────────────────────────────────────────────────────────┘
```

### **3. ACTIVITIES Collection**
```
┌─────────────────────────────────────────────────────────────┐
│                        ACTIVITIES                           │
├─────────────────────────────────────────────────────────────┤
│ _id: ObjectId (Primary Key)                                 │
│ task: ObjectId → Tasks._id (required, indexed)             │
│ user: ObjectId → Users._id (required)                      │
│                                                             │
│ // Activity Type & Content                                 │
│ type: String (required, enum: [                            │
│   "COMMENT", "ATTACHMENT_ADDED",                           │
│   "TASK_CREATED", "STATUS_CHANGED",                        │
│   "PRIORITY_CHANGED", "DUE_DATE_CHANGED",                  │
│   "ASSIGNMENT_CHANGED", "CHECKLIST_UPDATED",               │
│   "TASK_UPDATED", "TASK_DELETED"                           │
│ ])                                                          │
│                                                             │
│ content: {                                                  │
│   text: String (for comments)                              │
│   attachments: [AttachmentSchema] {                        │
│     name: String                                            │
│     url: String                                             │
│     size: Number                                            │
│     type: String (MIME type)                               │
│     uploadedBy: ObjectId → Users._id                       │
│     uploadedAt: Date                                        │
│   }                                                         │
│   changes: {                                                │
│     field: String (e.g., "status", "priority")            │
│     oldValue: Mixed                                         │
│     newValue: Mixed                                         │
│   }                                                         │
│   metadata: Mixed (flexible additional data)               │
│ }                                                           │
│                                                             │
│ // Activity Status                                         │
│ isVisible: Boolean (default: true)                         │
│ isEdited: Boolean (default: false)                         │
│ editedAt: Date                                              │
│                                                             │
│ // Collaboration Metrics (for ranking algorithm)          │
│ metrics: {                                                  │
│   responseTime: Number (minutes)                           │
│   engagementScore: Number (1-3, default: 1)               │
│   helpfulnessRating: Number (0-5, default: 0)             │
│ }                                                           │
│                                                             │
│ createdAt: Date (auto)                                     │
│ updatedAt: Date (auto)                                     │
│                                                             │
│ // Indexes for Performance                                 │
│ // Index: { task: 1, createdAt: -1 }                      │
│ // Index: { user: 1, createdAt: -1 }                      │
│ // Index: { type: 1, createdAt: -1 }                      │
└─────────────────────────────────────────────────────────────┘
```

### **4. NOTIFICATIONS Collection**
```
┌─────────────────────────────────────────────────────────────┐
│                      NOTIFICATIONS                          │
├─────────────────────────────────────────────────────────────┤
│ _id: ObjectId (Primary Key)                                 │
│ recipient: ObjectId → Users._id (required, indexed)        │
│ sender: ObjectId → Users._id (nullable, for user actions)  │
│                                                             │
│ // Notification Content                                    │
│ type: String (required, enum: [                            │
│   "TASK_ASSIGNED", "TASK_COMPLETED", "TASK_UPDATED",       │
│   "TASK_DELETED", "TASK_OVERDUE", "TASK_DUE_SOON",         │
│   "TASK_COMMENT_ADDED", "FRIEND_REQUEST_SENT",             │
│   "FRIEND_REQUEST_ACCEPTED", "FRIEND_REQUEST_DECLINED",     │
│   "BADGE_EARNED", "LEVEL_UP", "MISSION_COMPLETED",         │
│   "XP_GAINED", "SYSTEM_ANNOUNCEMENT", "MAINTENANCE_NOTICE", │
│   "WELCOME_MESSAGE"                                         │
│ ])                                                          │
│ title: String (required, max: 100)                         │
│ message: String (required, max: 500)                       │
│                                                             │
│ // Status & Metadata                                       │
│ isRead: Boolean (default: false, indexed)                  │
│ priority: String (enum: ["LOW", "MEDIUM", "HIGH", "URGENT"]) │
│                                                             │
│ // Related Entities                                        │
│ relatedTask: ObjectId → Tasks._id (nullable)               │
│ relatedUser: ObjectId → Users._id (nullable)               │
│ metadata: Mixed (flexible additional data)                 │
│                                                             │
│ // Interactive Actions                                     │
│ actions: [{                                                 │
│   label: String (required)                                 │
│   action: String (required, e.g., "ACCEPT_FRIEND")        │
│   style: String (enum: ["PRIMARY", "SECONDARY", "DANGER"]) │
│ }]                                                          │
│                                                             │
│ // Delivery Tracking                                       │
│ deliveryStatus: {                                          │
│   inApp: { delivered: Boolean, deliveredAt: Date }        │
│   email: { delivered: Boolean, deliveredAt: Date }        │
│   push: { delivered: Boolean, deliveredAt: Date }         │
│ }                                                           │
│                                                             │
│ expiresAt: Date (nullable, for auto-deletion)             │
│ createdAt: Date (auto)                                     │
│ updatedAt: Date (auto)                                     │
└─────────────────────────────────────────────────────────────┘
```

### **5. FRIENDREQUESTS Collection**
```
┌─────────────────────────────────────────────────────────────┐
│                     FRIENDREQUESTS                          │
├─────────────────────────────────────────────────────────────┤
│ _id: ObjectId (Primary Key)                                 │
│ sender: ObjectId → Users._id (required, indexed)           │
│ recipient: ObjectId → Users._id (required, indexed)        │
│                                                             │
│ // Request Status                                          │
│ status: String (enum: ["PENDING", "ACCEPTED", "DECLINED"], │
│                default: "PENDING", indexed)                │
│                                                             │
│ // Optional Content                                        │
│ message: String (max: 200, default: "")                   │
│                                                             │
│ // Response Tracking                                       │
│ respondedAt: Date (when accepted/declined)                 │
│ responseMessage: String (optional response note)           │
│                                                             │
│ // Auto-cleanup                                            │
│ expiresAt: Date (auto-expire after 30 days)               │
│                                                             │
│ createdAt: Date (auto)                                     │
│ updatedAt: Date (auto)                                     │
│                                                             │
│ // Compound Index for Performance                          │
│ // Index: { sender: 1, recipient: 1, status: 1 }          │
└─────────────────────────────────────────────────────────────┘
```

### **6. TEAMS Collection**
```
┌─────────────────────────────────────────────────────────────┐
│                          TEAMS                              │
├─────────────────────────────────────────────────────────────┤
│ _id: ObjectId (Primary Key)                                 │
│ name: String (required)                                     │
│ description: String                                         │
│ members: [ObjectId] → Users._id                            │
│                                                             │
│ createdAt: Date (auto)                                     │
│ updatedAt: Date (auto)                                     │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔗 Relationship Diagram

```
┌─────────┐    friends     ┌─────────┐
│  USERS  │◄──────────────►│  USERS  │
│         │                │         │
└─────────┘                └─────────┘
     │                          ▲
     │ createdBy                 │ assignedTo
     │                          │
     ▼                          │
┌─────────┐                ┌─────────┐
│  TASKS  │◄───────────────┤  USERS  │
│         │                │         │
└─────────┘                └─────────┘
     │                          ▲
     │ task                      │ user
     │                          │
     ▼                          │
┌─────────┐                ┌─────────┐
│ACTIVITIES│◄──────────────┤  USERS  │
│         │                │         │
└─────────┘                └─────────┘
                               ▲
                               │ recipient/sender
                               │
                          ┌─────────┐
                          │NOTIFICATIONS│
                          │         │
                          └─────────┘
                               ▲
                               │ sender/recipient
                               │
                          ┌─────────┐
                          │FRIENDREQ│
                          │         │
                          └─────────┘
                               ▲
                               │ members
                               │
                          ┌─────────┐
                          │  TEAMS  │
                          │         │
                          └─────────┘
```

---

## 📈 Key Database Features

### **Performance Optimizations:**
- **Indexes:** Strategic indexes on frequently queried fields
- **References:** ObjectId references for relationships
- **Embedded Documents:** TodoSchema and AttachmentSchema for performance
- **Compound Indexes:** Multi-field indexes for complex queries

### **Collaboration Ranking Data:**
- **Response Times:** Tracked in Tasks (assignedAt, acceptedAt)
- **Activity Metrics:** Stored in Activities collection
- **Engagement Scores:** Calculated from activity frequency and quality
- **Completion Tracking:** Enhanced todo system with user attribution

### **Scalability Features:**
- **Flexible Schemas:** Mixed types for extensibility
- **Auto-cleanup:** TTL indexes for temporary data
- **Notification System:** Comprehensive delivery tracking
- **Gamification:** Embedded in Users for performance

This schema supports the complete collaboration ranking system with real-time activity tracking, comprehensive notification management, and scalable gamification features.
