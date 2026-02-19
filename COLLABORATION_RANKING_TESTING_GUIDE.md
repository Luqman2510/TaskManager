# Collaboration Ranking Testing Guide

## **🎯 Testing Overview**

This guide provides step-by-step instructions to test the collaboration ranking functionality in the Task Manager web application.

## **📋 Prerequisites**

### 1. **Data Requirements**
- At least 2 users in the system (you + 1 friend)
- At least 3-5 tasks with different statuses
- Some tasks assigned between users
- Some activities (comments/attachments) in task timelines

### 2. **User Setup**
- User A (Primary tester)
- User B (Friend/collaborator)
- Both users should be friends in the system

## **🔧 Step-by-Step Testing Process**

### **Phase 1: Basic Setup Verification**

#### Step 1: Navigate to Collaboration Ranking
1. Log into the application
2. Go to sidebar menu
3. Click on "Collaboration Ranking" (should be in the menu)
4. **Expected Result**: Page loads without errors

#### Step 2: Enable Debug Mode
1. Look for "🐛 Debug Mode" button in the top section
2. Click to enable debug mode
3. **Expected Result**: Yellow debug panel appears with data status

#### Step 3: Check Data Loading
1. Click "📊 Log Data" button in debug panel
2. Open browser console (F12)
3. **Expected Result**: Console shows:
   ```
   🐛 DEBUG INFO:
   Current User: [Your user object]
   Friends: [Array of friends]
   User Tasks: [Array of tasks]
   Activity Data: [Object with task activity data]
   Rankings: [Array of calculated rankings]
   ```

### **Phase 2: Data Validation**

#### Step 4: Verify Friends Data
1. Check debug panel shows "Friends: X found" (X > 0)
2. If 0 friends found:
   - Go to Friends/Users page
   - Send friend requests
   - Accept friend requests
   - Return to Collaboration Ranking

#### Step 5: Verify Tasks Data
1. Check debug panel shows "Tasks: X found" (X > 0)
2. If 0 tasks found:
   - Create some tasks
   - Assign tasks to friends
   - Have friends assign tasks to you
   - Return to Collaboration Ranking

#### Step 6: Verify Rankings Calculation
1. Check debug panel shows "Rankings: X calculated"
2. If 0 rankings:
   - Click "Recalculate Rankings" button
   - Check console for errors
   - Verify you have collaborative tasks (assigned to/from friends)

### **Phase 3: Functionality Testing**

#### Step 7: Test Ranking Display
1. Look at the main rankings table
2. **Expected Results**:
   - Table shows your friends/collaborators
   - Each row has: Rank, Name, Score, Reciprocity, Completion, Response Time, Activity, Risk Level
   - Scores are between 0-100
   - Activity column shows comment/attachment counts

#### Step 8: Test Filtering
1. Click "All Collaborators" - should show all rankings
2. Click "Top Performers" - should show only scores ≥ 70
3. Click "Risk Assessment" - should show only HIGH/MEDIUM risk users
4. **Expected Result**: Table content changes based on filter

#### Step 9: Test Activity Integration
1. Go to a task that has both you and a friend assigned
2. Add comments in the Activities/Timeline tab
3. Add attachments in the Activities/Timeline tab
4. Return to Collaboration Ranking
5. Click "Clear Cache & Refresh" in debug panel
6. **Expected Result**: Activity counts should update in the table

### **Phase 4: Algorithm Testing**

#### Step 10: Test Score Components
Create test scenarios and verify scores change appropriately:

1. **Reciprocity Test**:
   - Assign 3 tasks to Friend A
   - Have Friend A assign 1 task to you
   - Expected: Reciprocity ratio ≈ 33% (1/3)

2. **Completion Test**:
   - Complete tasks assigned by friends
   - Have friends complete tasks you assigned
   - Expected: Completion rates should reflect actual completions

3. **Response Time Test**:
   - Accept task assignments quickly (within hours)
   - Expected: Better response time category (FAST/INSTANT)

4. **Activity Test**:
   - Add multiple comments to collaborative tasks
   - Add attachments to collaborative tasks
   - Expected: Higher activity counts and communication scores

## **🐛 Troubleshooting Common Issues**

### Issue 1: No Rankings Displayed
**Symptoms**: Empty table, "0 calculated" in debug
**Solutions**:
1. Verify you have friends in the system
2. Verify you have tasks assigned to/from friends
3. Check browser console for API errors
4. Try "Clear Cache & Refresh" button

### Issue 2: Rankings Not Updating
**Symptoms**: Old data, scores don't change
**Solutions**:
1. Click "Recalculate Rankings" button
2. Check if activities are being saved (go to task timeline)
3. Verify API endpoints are working (check Network tab)

### Issue 3: Activity Data Missing
**Symptoms**: Activity column shows 0s
**Solutions**:
1. Go to task details → Activities/Timeline tab
2. Add comments and attachments
3. Return to ranking page and refresh
4. Check if API_PATHS.TASKS.GET_ACTIVITY_STATS is working

### Issue 4: Console Errors
**Common Errors & Solutions**:
- `Cannot read property '_id' of undefined`: User/friend data not loaded
- `Failed to fetch activity stats`: Backend API issue
- `Rankings calculation failed`: Check task data structure

## **📊 Expected Test Results**

### Successful Test Indicators:
- ✅ Debug panel shows all data loaded (users, friends, tasks)
- ✅ Rankings table displays with calculated scores
- ✅ Activity metrics show real comment/attachment counts
- ✅ Filtering works correctly
- ✅ Scores update when new activities are added
- ✅ Console shows successful API calls

### Performance Benchmarks:
- Page load: < 3 seconds
- Rankings calculation: < 5 seconds
- Activity data fetch: < 2 seconds per task

## **🔄 Continuous Testing**

### Daily Testing Routine:
1. Add new collaborative tasks
2. Interact in task timelines (comments/attachments)
3. Check if rankings update automatically
4. Verify scores reflect recent activities

### Weekly Testing:
1. Test with different user combinations
2. Test edge cases (no tasks, no friends, etc.)
3. Verify algorithm accuracy with known data

## **📝 Test Data Creation Script**

To create comprehensive test data, follow this sequence:

1. **Create Users**: Register 3-4 test accounts
2. **Create Friendships**: Send/accept friend requests between all users
3. **Create Tasks**: Create 10+ tasks with various priorities and due dates
4. **Assign Tasks**: Assign tasks between users (create reciprocal relationships)
5. **Complete Tasks**: Mark some tasks as completed (vary completion rates)
6. **Add Activities**: Add comments and attachments to collaborative tasks
7. **Test Scenarios**: Create specific scenarios (high reciprocity, low completion, etc.)

This comprehensive testing approach will help identify any issues with the collaboration ranking system and ensure it's working as expected.
