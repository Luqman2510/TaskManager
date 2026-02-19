# 🔥 Firebase Integration Test Guide

## 📋 Firebase Configuration Verified

### **✅ Current Setup:**
- **Project ID**: `finalyearproject-c4f81`
- **Storage Bucket**: `finalyearproject-c4f81.firebasestorage.app`
- **Configuration**: Properly configured in `frontend/Task-Manager/src/config/firebase.js`
- **Service**: Firebase Storage initialized and ready

---

## 🧪 Testing the Collaborative Subtask Evidence System

### **Test Scenario 1: Personal Task (Single User)**
1. **Create a task** assigned to only yourself
2. **Add subtasks** to the task
3. **Click "Submit"** on a subtask
4. **Verify**: Should show confirmation buttons (✓ and ✗) immediately
5. **Confirm**: Subtask should be marked as completed

### **Test Scenario 2: Collaborative Task (Multiple Users)**
1. **Create a task** assigned to multiple users (yourself + friends)
2. **Add subtasks** to the task
3. **Click "Submit"** on a subtask
4. **Verify**: Should open the evidence modal
5. **Test File Upload**:
   - Select images, PDFs, or videos
   - Verify file validation (10MB limit)
   - Upload to Firebase Storage
6. **Test Link Evidence**:
   - Add a valid URL
   - Verify URL validation
7. **Submit**: Should show pending state
8. **Peer Confirmation**: Other users should see confirmation buttons

---

## 📁 File Upload Testing

### **Supported File Types:**
```
✅ Images: .jpg, .jpeg, .png, .gif, .webp
✅ Documents: .pdf, .doc, .docx, .txt
✅ Videos: .mp4, .avi, .mov
✅ Archives: .zip
✅ Links: Any valid URL
```

### **Firebase Storage Structure:**
```
finalyearproject-c4f81.firebasestorage.app/
├── task-attachments/          (existing task attachments)
└── subtask-evidence/          (new collaborative evidence)
    ├── 1735123456789_document.pdf
    ├── 1735123457890_screenshot.png
    └── 1735123458901_video.mp4
```

### **File Validation Rules:**
- **Max Size**: 10MB per file
- **File Types**: Validated against whitelist
- **Security**: Firebase Storage rules apply
- **Naming**: Timestamp prefix prevents conflicts

---

## 🔧 Technical Integration Points

### **Frontend Integration:**
```javascript
// Uses existing FileUploadService
const uploadedFile = await FileUploadService.uploadFile(file, 'subtask-evidence');

// Firebase Storage path structure
// subtask-evidence/[timestamp]_[filename]

// Returns Firebase download URL
{
  url: "https://firebasestorage.googleapis.com/...",
  name: "document.pdf",
  size: 1024000,
  type: "application/pdf",
  fileName: "1735123456789_document.pdf"
}
```

### **Backend Schema:**
```javascript
// Enhanced todoSchema with evidence field
evidence: [{
  name: String,           // Original filename
  url: String,            // Firebase download URL
  size: Number,           // File size in bytes
  type: String,           // MIME type
  uploadedBy: ObjectId,   // User who uploaded
  uploadedAt: Date        // Upload timestamp
}]
```

---

## 🎯 Expected Behavior

### **File Upload Flow:**
1. **User selects files** → File validation runs
2. **Valid files** → Upload to Firebase Storage
3. **Firebase returns URLs** → Store in component state
4. **User submits** → Evidence saved to database
5. **Peer views** → Can download/view from Firebase

### **Evidence Display:**
- **File Icons**: Different icons for different file types
- **File Info**: Name, size, type displayed
- **Actions**: View/download and copy link buttons
- **Security**: Firebase Storage security rules apply

### **Error Handling:**
- **File too large**: "File size must be less than 10MB"
- **Invalid type**: "File type not supported"
- **Upload failure**: "Failed to upload [filename]"
- **Network issues**: Proper error messages and retry options

---

## 🚀 Testing Checklist

### **Pre-Test Setup:**
- [ ] Ensure Firebase project is active
- [ ] Verify internet connection
- [ ] Have test files ready (various types and sizes)
- [ ] Create collaborative tasks with multiple users

### **File Upload Tests:**
- [ ] Upload single image file
- [ ] Upload multiple files at once
- [ ] Upload large file (should fail at 10MB+)
- [ ] Upload unsupported file type (should fail)
- [ ] Upload with slow internet (test progress)
- [ ] Upload PDF document
- [ ] Upload video file
- [ ] Add link evidence
- [ ] Submit without evidence

### **Collaborative Flow Tests:**
- [ ] Submit evidence as User A
- [ ] View pending submission as User B
- [ ] Confirm submission as User B
- [ ] Verify completion status
- [ ] Test rejection flow
- [ ] Test resubmission after rejection

### **UI/UX Tests:**
- [ ] Modal opens correctly
- [ ] File selection works
- [ ] Progress indicators show
- [ ] Error messages display
- [ ] Success notifications appear
- [ ] Evidence displays properly
- [ ] Download/view buttons work
- [ ] Copy link functionality works

---

## 🔍 Debugging Tips

### **Common Issues:**
1. **Firebase Rules**: Ensure storage rules allow authenticated uploads
2. **CORS Issues**: Firebase should handle this automatically
3. **File Size**: Check browser network tab for actual upload size
4. **Authentication**: Ensure user is properly authenticated

### **Debug Console Commands:**
```javascript
// Check Firebase config
console.log(storage);

// Test file validation
FileUploadService.validateFile(file, 10);

// Check current user
console.log(currentUser);

// View subtask attachments
console.log(subtaskAttachments);
```

### **Firebase Console Verification:**
1. Go to Firebase Console → Storage
2. Check `subtask-evidence/` folder
3. Verify files are uploaded with correct names
4. Test download URLs work

---

## 🎉 Success Criteria

### **✅ Integration is successful if:**
- Files upload to Firebase Storage without errors
- Download URLs are generated correctly
- Evidence displays in the UI with proper icons
- Peer confirmation flow works end-to-end
- File validation prevents invalid uploads
- Error handling provides clear feedback
- Performance is acceptable for typical file sizes

### **📊 Performance Expectations:**
- **Small files (< 1MB)**: Upload in 2-5 seconds
- **Medium files (1-5MB)**: Upload in 5-15 seconds
- **Large files (5-10MB)**: Upload in 15-30 seconds
- **UI responsiveness**: No blocking during uploads
- **Error recovery**: Graceful handling of failures

The Firebase integration is now complete and ready for testing! 🚀
