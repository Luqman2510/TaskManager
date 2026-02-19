import React, { useEffect, useState, useContext } from "react";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";
import { UserContext } from "../../context/userContext";
import { toast } from "react-toastify";
import {
  LuTrendingUp,
  LuStar,
  LuClock,
  LuUserX,
  LuMessageCircle,
  LuFilter,
  LuRefreshCw,

  LuUsers,
  LuAward,
  LuShield,
  LuZap
} from "react-icons/lu";

const CollaborationRanking = () => {
  const { user: contextUser } = useContext(UserContext);
  const [currentUser, setCurrentUser] = useState(null);
  const [friends, setFriends] = useState([]);
  const [userTasks, setUserTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rankingFilter, setRankingFilter] = useState('all');
  const [refreshing, setRefreshing] = useState(false);
  const [activityData, setActivityData] = useState({}); // Store activity data for tasks
  const [rankings, setRankings] = useState([]); // Store calculated rankings
  const [debugMode, setDebugMode] = useState(false); // Debug mode for testing

  // Fetch data on component mount
  useEffect(() => {
    fetchAllData();
  }, [contextUser]);

  // Recalculate rankings when data changes
  useEffect(() => {
    if (friends.length > 0 && userTasks.length > 0 && currentUser) {
      updateRankings();
    }
  }, [friends, userTasks, currentUser]);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      
      // Get current user
      let user = contextUser;
      if (!user) {
        try {
          const profileRes = await axiosInstance.get("/api/auth/profile");
          user = profileRes.data;
        } catch (error) {
          // Fallback user
          user = { _id: "686899e58df03c0034242553", name: "Luqman" };
        }
      }
      setCurrentUser(user);

      // Fetch friends
      const friendsRes = await axiosInstance.get("/api/users/friends");
      setFriends(friendsRes.data);

      // Fetch user tasks
      const tasksRes = await axiosInstance.get("/api/tasks");
      const allTasks = Array.isArray(tasksRes.data) ? tasksRes.data :
                     tasksRes.data?.tasks || tasksRes.data?.data || [];
      setUserTasks(allTasks);

      // Calculate rankings after data is loaded
      // Note: We'll trigger this after state updates are complete
      setTimeout(() => updateRankings(), 100);

    } catch (error) {
      console.error("Error fetching collaboration data:", error);
      toast.error("Failed to load collaboration data");
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchAllData();
    setRefreshing(false);
    toast.success("Collaboration data refreshed!");
  };

  // ===== COLLABORATION RANKING FUNCTIONS =====
  
  // Calculate response time in hours
  const calculateResponseTime = (assignedAt, respondedAt) => {
    if (!assignedAt || !respondedAt) return null;
    const assigned = new Date(assignedAt);
    const responded = new Date(respondedAt);
    return (responded - assigned) / (1000 * 60 * 60);
  };

  // Format response time for display
  const formatResponseTime = (hours) => {
    if (hours === null || hours === undefined) return "No data";
    if (hours < 1) return `${Math.round(hours * 60)} min`;
    if (hours < 24) return `${Math.round(hours)} hrs`;
    return `${Math.round(hours / 24)} days`;
  };

  // Get response time category with color and icon
  const getResponseTimeCategory = (averageHours) => {
    if (averageHours === null || averageHours === undefined)
      return { category: "NO_DATA", color: "gray", icon: "❓" };
    if (averageHours <= 2) return { category: "INSTANT", color: "green", icon: "⚡" };
    if (averageHours <= 8) return { category: "FAST", color: "blue", icon: "🚀" };
    if (averageHours <= 24) return { category: "NORMAL", color: "yellow", icon: "⏰" };
    if (averageHours <= 72) return { category: "SLOW", color: "orange", icon: "🐌" };
    return { category: "VERY_SLOW", color: "red", icon: "🚨" };
  };

  // Fetch activity statistics for a specific task
  const fetchTaskActivityStats = async (taskId) => {
    try {
      const response = await axiosInstance.get(API_PATHS.TASKS.GET_ACTIVITY_STATS(taskId));
      return response.data.stats || [];
    } catch (error) {
      console.error(`Error fetching activity stats for task ${taskId}:`, error);
      return [];
    }
  };

  // Enhanced function to calculate activity-based collaboration metrics
  const calculateActivityBasedMetrics = async (friend, tasksAssignedToFriend, tasksFromFriend) => {
    const allTasks = [...tasksAssignedToFriend, ...tasksFromFriend];
    let totalComments = 0;
    let totalAttachments = 0;
    let totalEngagementScore = 0;
    let totalResponseTime = 0;
    let responseTimeCount = 0;
    let friendActivityCount = 0;

    // Fetch activity data for all relevant tasks
    for (const task of allTasks) {
      const taskStats = activityData[task._id] || await fetchTaskActivityStats(task._id);

      // Cache the activity data
      if (!activityData[task._id]) {
        setActivityData(prev => ({ ...prev, [task._id]: taskStats }));
      }

      // Find friend's activity stats in this task
      const friendStats = taskStats.find(stat => stat.user._id === friend._id);
      if (friendStats) {
        totalComments += friendStats.comments || 0;
        totalAttachments += friendStats.attachments || 0;
        totalEngagementScore += friendStats.totalEngagementScore || 0;

        if (friendStats.avgResponseTime) {
          totalResponseTime += friendStats.avgResponseTime;
          responseTimeCount++;
        }

        friendActivityCount++;
      }
    }

    // Calculate metrics based on real activity data
    const totalTasks = allTasks.length;
    const completedTasks = allTasks.filter(task => task.status === 'Completed').length;

    // Communication Quality Score (0-100)
    // Based on comments per task and completion rate
    const commentsPerTask = totalTasks > 0 ? totalComments / totalTasks : 0;
    const communicationScore = Math.min(100, (commentsPerTask * 25) + (completedTasks / Math.max(totalTasks, 1)) * 50 + 25);

    // Engagement Consistency Score (0-100)
    // Based on total engagement score and activity participation
    const participationRate = totalTasks > 0 ? friendActivityCount / totalTasks : 0;
    const avgEngagementPerTask = friendActivityCount > 0 ? totalEngagementScore / friendActivityCount : 1;
    const engagementScore = Math.min(100, (participationRate * 50) + (avgEngagementPerTask * 16.67)); // Max engagement is 3

    // Response Consistency (0-100)
    // Based on how often they respond with activities
    const responseConsistency = Math.round(participationRate * 100);

    // Collaboration Quality Score (0-100)
    // Overall quality based on communication and engagement
    const collaborationQuality = Math.round((communicationScore * 0.6) + (engagementScore * 0.4));

    // Average activity response time (convert from minutes to hours)
    const averageActivityResponseTime = responseTimeCount > 0 ?
      (totalResponseTime / responseTimeCount) / 60 : null;

    return {
      communicationScore: Math.round(communicationScore),
      engagementScore: Math.round(engagementScore),
      responseConsistency,
      collaborationQuality,
      totalComments,
      totalAttachments,
      averageActivityResponseTime,
      participationRate: Math.round(participationRate * 100)
    };
  };

  // Helper function to calculate response time variance
  const calculateResponseTimeVariance = (tasks) => {
    if (tasks.length < 2) return 0;

    const responseTimes = tasks.map(task => calculateResponseTime(task.assignedAt, task.acceptedAt)).filter(time => time !== null);
    if (responseTimes.length < 2) return 0;

    const mean = responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length;
    const variance = responseTimes.reduce((sum, time) => sum + Math.pow(time - mean, 2), 0) / responseTimes.length;

    return Math.sqrt(variance); // Standard deviation
  };

  // Calculate collaboration metrics for a specific friend
  const calculateCollaborationMetrics = async (friend) => {
    if (!userTasks || !currentUser) {
      console.log(`⚠️ Missing data for ${friend.name}:`, { userTasks: !!userTasks, currentUser: !!currentUser });
      return null;
    }

    if (debugMode) {
      console.log(`🔍 Calculating metrics for ${friend.name}...`);
    }

    // Helper function to extract ID from user object or string
    const extractUserId = (user) => {
      if (typeof user === 'string') return user;
      if (typeof user === 'object' && user) {
        return user._id || user.id;
      }
      return null;
    };

    if (debugMode) {
      console.log(`🔧 ID Extraction Debug for ${friend.name}:`);
      console.log('Friend object:', friend);
      console.log('Extracted friend ID:', extractUserId(friend));
      console.log('Current user object:', currentUser);
      console.log('Extracted current user ID:', extractUserId(currentUser));
    }

    // Tasks assigned TO the friend by current user
    const tasksAssignedToFriend = userTasks.filter(task => {
      if (!task.assignedTo || !Array.isArray(task.assignedTo)) return false;

      const isAssignedToFriend = task.assignedTo.some(assignee => {
        const assigneeId = extractUserId(assignee);
        const friendId = extractUserId(friend);
        return assigneeId === friendId;
      });

      const createdById = extractUserId(task.createdBy);
      const currentUserId = extractUserId(currentUser);
      const isCreatedByCurrentUser = createdById === currentUserId;

      return isAssignedToFriend && isCreatedByCurrentUser;
    });

    // Tasks assigned BY the friend to current user
    const tasksFromFriend = userTasks.filter(task => {
      if (!task.assignedTo || !Array.isArray(task.assignedTo)) return false;

      const isAssignedToCurrentUser = task.assignedTo.some(assignee => {
        const assigneeId = extractUserId(assignee);
        const currentUserId = extractUserId(currentUser);
        return assigneeId === currentUserId;
      });

      const createdById = extractUserId(task.createdBy);
      const friendId = extractUserId(friend);
      const isCreatedByFriend = createdById === friendId;

      return isAssignedToCurrentUser && isCreatedByFriend;
    });

    if (debugMode) {
      console.log(`📊 Task analysis for ${friend.name}:`, {
        tasksGivenToFriend: tasksAssignedToFriend.length,
        tasksReceivedFromFriend: tasksFromFriend.length,
        tasksGivenTitles: tasksAssignedToFriend.map(t => t.title),
        tasksReceivedTitles: tasksFromFriend.map(t => t.title)
      });

      // Debug task matching logic
      console.log(`🔍 Task matching debug for ${friend.name}:`);
      console.log('Friend ID:', friend._id);
      console.log('Current User ID:', currentUser._id);

      userTasks.forEach((task, index) => {
        if (index < 3) { // Show first 3 tasks for debugging
          console.log(`Task ${index + 1}: "${task.title}"`);
          console.log('  - assignedTo:', task.assignedTo);
          console.log('  - createdBy:', task.createdBy);
          console.log('  - status:', task.status);

          if (task.assignedTo && Array.isArray(task.assignedTo)) {
            const assigneeIds = task.assignedTo.map(assignee =>
              typeof assignee === 'string' ? assignee : (assignee._id || assignee.id || assignee)
            );
            console.log('  - assignee IDs:', assigneeIds);
            console.log('  - includes friend?', assigneeIds.includes(friend._id));
            console.log('  - includes current user?', assigneeIds.includes(currentUser._id));
          }
        }
      });
    }

    // Calculate detailed completion metrics
    const totalTasksGiven = tasksAssignedToFriend.length;
    const totalTasksReceived = tasksFromFriend.length;

    // Tasks I assigned to friend - their completion performance
    const completedTasksByFriend = tasksAssignedToFriend.filter(task => task.status === 'Completed').length;
    const inProgressTasksByFriend = tasksAssignedToFriend.filter(task => task.status === 'In Progress').length;
    const pendingTasksByFriend = tasksAssignedToFriend.filter(task => task.status === 'Pending').length;
    const completionRate = totalTasksGiven > 0 ? (completedTasksByFriend / totalTasksGiven) * 100 : 0;

    // Tasks friend assigned to me - my completion performance for them
    const completedTasksForFriend = tasksFromFriend.filter(task => task.status === 'Completed').length;
    const myCompletionRateForFriend = totalTasksReceived > 0 ? (completedTasksForFriend / totalTasksReceived) * 100 : 0;

    // Mutual completion metrics
    const mutualCompletionRate = (completionRate + myCompletionRateForFriend) / 2;

    // Calculate reciprocity ratio
    const reciprocityRatio = totalTasksGiven > 0 ? totalTasksReceived / totalTasksGiven : 0;

    // Calculate average response time with fallback
    let tasksWithResponseTime = tasksAssignedToFriend.filter(task => task.assignedAt && task.acceptedAt);

    // Fallback: if no assignedAt/acceptedAt, use createdAt and updatedAt as approximation
    if (tasksWithResponseTime.length === 0 && tasksAssignedToFriend.length > 0) {
      tasksWithResponseTime = tasksAssignedToFriend.filter(task => task.createdAt && task.updatedAt);
      if (debugMode && tasksWithResponseTime.length > 0) {
        console.log(`⚠️ Using createdAt/updatedAt fallback for response time calculation`);
      }
    }

    const totalResponseTime = tasksWithResponseTime.reduce((sum, task) => {
      let responseTime;
      if (task.assignedAt && task.acceptedAt) {
        responseTime = calculateResponseTime(task.assignedAt, task.acceptedAt);
      } else if (task.createdAt && task.updatedAt) {
        // Fallback: assume task was "accepted" when first updated
        responseTime = calculateResponseTime(task.createdAt, task.updatedAt);
      }
      return sum + (responseTime || 0);
    }, 0);

    const averageResponseTime = tasksWithResponseTime.length > 0 ? totalResponseTime / tasksWithResponseTime.length : null;

    // Determine free rider risk
    let freeRiderRisk = 'LOW';
    if (reciprocityRatio < 0.3 || completionRate < 50) freeRiderRisk = 'HIGH';
    else if (reciprocityRatio < 0.6 || completionRate < 75) freeRiderRisk = 'MEDIUM';

    // Enhanced collaboration metrics using Activities/Timeline data
    const enhancedMetrics = await calculateActivityBasedMetrics(friend, tasksAssignedToFriend, tasksFromFriend);

    // Calculate overall collaboration score with enhanced metrics
    const collaborationScore = Math.round(
      (reciprocityRatio * 25) +                    // 25% weight on reciprocity
      (completionRate * 0.3) +                     // 30% weight on completion
      ((averageResponseTime ? Math.max(0, 100 - averageResponseTime) : 50) * 0.15) + // 15% weight on response time
      (Math.min(totalTasksGiven + totalTasksReceived, 50) * 0.1) + // 10% weight on volume
      (enhancedMetrics.communicationScore * 0.15) + // 15% weight on communication quality
      (enhancedMetrics.engagementScore * 0.05)      // 5% weight on engagement consistency
    );

    return {
      userId: friend._id,
      name: friend.name,
      avatar: friend.avatar,
      collaborationScore,
      reciprocityRatio,
      completionRate,
      averageResponseTime,
      totalCollaborations: totalTasksGiven + totalTasksReceived,
      tasksGiven: totalTasksGiven,
      tasksReceived: totalTasksReceived,
      freeRiderRisk,
      trend: 'STABLE',
      // Enhanced completion metrics
      completionDetails: {
        theirCompletion: {
          completed: completedTasksByFriend,
          inProgress: inProgressTasksByFriend,
          pending: pendingTasksByFriend,
          rate: completionRate
        },
        myCompletion: {
          completed: completedTasksForFriend,
          total: totalTasksReceived,
          rate: myCompletionRateForFriend
        },
        mutualRate: mutualCompletionRate
      },
      // Enhanced activity-based metrics
      activityMetrics: {
        communicationScore: enhancedMetrics.communicationScore,
        engagementScore: enhancedMetrics.engagementScore,
        responseConsistency: enhancedMetrics.responseConsistency,
        collaborationQuality: enhancedMetrics.collaborationQuality,
        totalComments: enhancedMetrics.totalComments,
        totalAttachments: enhancedMetrics.totalAttachments,
        averageActivityResponseTime: enhancedMetrics.averageActivityResponseTime
      }
    };
  };

  // Calculate collaboration rankings for all friends
  const calculateCollaborationRankings = async () => {
    if (!friends || friends.length === 0) return [];

    const rankingPromises = friends.map(friend => calculateCollaborationMetrics(friend));
    const rankings = await Promise.all(rankingPromises);

    return rankings
      .filter(metrics => metrics !== null)
      .sort((a, b) => b.collaborationScore - a.collaborationScore)
      .map((collab, index) => ({ ...collab, rank: index + 1 }));
  };

  // Calculate and update rankings
  const updateRankings = async () => {
    try {
      console.log('🔄 Updating collaboration rankings...');
      console.log('📊 Data available:', {
        friends: friends.length,
        userTasks: userTasks.length,
        currentUser: currentUser?.name || 'Unknown'
      });

      const newRankings = await calculateCollaborationRankings();
      console.log('✅ Rankings calculated:', newRankings);
      setRankings(newRankings);

      if (debugMode) {
        toast.success(`Rankings updated! Found ${newRankings.length} collaborators`);
      }
    } catch (error) {
      console.error('❌ Error calculating rankings:', error);
      toast.error('Failed to calculate collaboration rankings');
    }
  };

  // Debug function to log all data
  const logDebugInfo = () => {
    console.log('🐛 DEBUG INFO:');
    console.log('Current User:', currentUser);
    console.log('Friends:', friends);
    console.log('User Tasks:', userTasks);
    console.log('Activity Data:', activityData);
    console.log('Rankings:', rankings);
    console.log('Ranking Filter:', rankingFilter);

    // Additional detailed analysis
    console.log('\n📊 DETAILED ANALYSIS:');

    // Analyze tasks for collaboration
    if (userTasks && currentUser && friends.length > 0) {
      const friend = friends[0]; // Analyze first friend

      const tasksToFriend = userTasks.filter(task =>
        task.assignedTo && task.assignedTo.some(assignee =>
          (typeof assignee === 'string' ? assignee : assignee._id) === friend._id
        ) && task.createdBy === currentUser._id
      );

      const tasksFromFriend = userTasks.filter(task =>
        task.assignedTo && task.assignedTo.some(assignee =>
          (typeof assignee === 'string' ? assignee : assignee._id) === currentUser._id
        ) && task.createdBy === friend._id
      );

      console.log(`Tasks assigned TO ${friend.name}:`, tasksToFriend.length);
      console.log(`Tasks assigned FROM ${friend.name}:`, tasksFromFriend.length);
      console.log('Tasks TO friend details:', tasksToFriend.map(t => ({ title: t.title, status: t.status })));
      console.log('Tasks FROM friend details:', tasksFromFriend.map(t => ({ title: t.title, status: t.status })));

      // Check task structure
      if (userTasks.length > 0) {
        console.log('Sample task structure:', {
          title: userTasks[0].title,
          assignedTo: userTasks[0].assignedTo,
          createdBy: userTasks[0].createdBy,
          status: userTasks[0].status,
          hasAssignedAt: !!userTasks[0].assignedAt,
          hasAcceptedAt: !!userTasks[0].acceptedAt
        });
      }
    }

    // Check current user ID format
    console.log('Current User ID:', currentUser?._id);
    console.log('Friend IDs:', friends.map(f => ({ name: f.name, id: f._id })));
  };

  // Filter rankings based on current filter
  const getFilteredRankings = () => {
    switch (rankingFilter) {
      case 'top':
        return rankings.filter(r => r.collaborationScore >= 70);
      case 'risk':
        return rankings.filter(r => r.freeRiderRisk === 'HIGH' || r.freeRiderRisk === 'MEDIUM');
      default:
        return rankings;
    }
  };

  const handleFriendMessage = (friend) => {
    toast.info(`Opening conversation with ${friend.name}`);
    // TODO: Implement messaging functionality
  };

  const handleLimitCollaboration = (friend) => {
    if (window.confirm(`Are you sure you want to limit collaboration with ${friend.name}? This will reduce their task assignment priority.`)) {
      toast.warning(`Collaboration limited with ${friend.name}`);
      // TODO: Implement collaboration limiting
    }
  };

  if (loading) {
    return (
      <DashboardLayout activeMenu="Collaboration Ranking">
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600 font-medium">Loading collaboration insights...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout activeMenu="Collaboration Ranking">
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Header Section */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-4xl font-bold text-gray-900 mb-2">
                  🏆 Collaboration Rankings
                </h1>
                <p className="text-gray-600 text-lg">
                  Discover your best collaborators and identify collaboration patterns
                </p>
              </div>
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all duration-200 disabled:opacity-50"
              >
                <LuRefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                {refreshing ? 'Refreshing...' : 'Refresh Data'}
              </button>
            </div>

            {/* Filter Tabs */}
            <div className="flex bg-gray-100 rounded-xl p-1 w-fit">
              <button
                onClick={() => setRankingFilter("all")}
                className={`px-6 py-3 rounded-lg transition-all duration-200 flex items-center gap-2 ${
                  rankingFilter === "all"
                    ? "bg-white text-blue-600 shadow-md"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <LuUsers size={16} />
                All ({friends.length})
              </button>
              <button
                onClick={() => setRankingFilter("top")}
                className={`px-6 py-3 rounded-lg transition-all duration-200 flex items-center gap-2 ${
                  rankingFilter === "top"
                    ? "bg-white text-blue-600 shadow-md"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <LuAward size={16} />
                Top Performers
              </button>
              <button
                onClick={() => setRankingFilter("risk")}
                className={`px-6 py-3 rounded-lg transition-all duration-200 flex items-center gap-2 ${
                  rankingFilter === "risk"
                    ? "bg-white text-red-600 shadow-md"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <LuShield size={16} />
                Risk Assessment
              </button>
            </div>

            {/* Debug Panel */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => setDebugMode(!debugMode)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  debugMode
                    ? "bg-yellow-100 text-yellow-800 border border-yellow-300"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                🐛 Debug Mode
              </button>
              {debugMode && (
                <button
                  onClick={logDebugInfo}
                  className="px-4 py-2 bg-blue-100 text-blue-800 rounded-lg text-sm font-medium hover:bg-blue-200 transition-colors"
                >
                  📊 Log Data
                </button>
              )}
            </div>
          </div>

          {/* Debug Info Panel */}
          {debugMode && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 mb-6">
              <h3 className="text-lg font-semibold text-yellow-800 mb-4">🐛 Debug Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <strong className="text-yellow-800">Data Status:</strong>
                  <ul className="mt-2 space-y-1 text-yellow-700">
                    <li>• Current User: {currentUser?.name || 'Not loaded'}</li>
                    <li>• Friends: {friends.length} found</li>
                    <li>• Tasks: {userTasks.length} found</li>
                    <li>• Rankings: {rankings.length} calculated</li>
                  </ul>
                </div>
                <div>
                  <strong className="text-yellow-800">API Status:</strong>
                  <ul className="mt-2 space-y-1 text-yellow-700">
                    <li>• Loading: {loading ? 'Yes' : 'No'}</li>
                    <li>• Refreshing: {refreshing ? 'Yes' : 'No'}</li>
                    <li>• Activity Cache: {Object.keys(activityData).length} tasks</li>
                  </ul>
                </div>
                <div>
                  <strong className="text-yellow-800">Actions:</strong>
                  <div className="mt-2 space-y-2">
                    <button
                      onClick={() => updateRankings()}
                      className="block w-full px-3 py-1 bg-yellow-200 text-yellow-800 rounded text-xs hover:bg-yellow-300"
                    >
                      Recalculate Rankings
                    </button>
                    <button
                      onClick={() => {
                        setActivityData({});
                        updateRankings();
                      }}
                      className="block w-full px-3 py-1 bg-yellow-200 text-yellow-800 rounded text-xs hover:bg-yellow-300"
                    >
                      Clear Cache & Refresh
                    </button>
                    <button
                      onClick={async () => {
                        if (userTasks.length > 0) {
                          console.log('🔍 Testing activity fetch for first task...');
                          const testTask = userTasks[0];
                          const stats = await fetchTaskActivityStats(testTask._id);
                          console.log(`Activity stats for "${testTask.title}":`, stats);
                          toast.success(`Activity test completed - check console`);
                        } else {
                          toast.error('No tasks available for testing');
                        }
                      }}
                      className="block w-full px-3 py-1 bg-blue-200 text-blue-800 rounded text-xs hover:bg-blue-300"
                    >
                      Test Activity Fetch
                    </button>
                    <button
                      onClick={() => {
                        console.log('📅 Response Time Debug:');
                        const collaborativeTasks = userTasks.filter(task =>
                          task.assignedTo && task.assignedTo.length > 0
                        );

                        collaborativeTasks.slice(0, 3).forEach((task, index) => {
                          console.log(`Task ${index + 1}: "${task.title}"`);
                          console.log('  - assignedAt:', task.assignedAt);
                          console.log('  - acceptedAt:', task.acceptedAt);
                          console.log('  - createdAt:', task.createdAt);
                          console.log('  - updatedAt:', task.updatedAt);
                        });

                        toast.success('Response time debug completed - check console');
                      }}
                      className="block w-full px-3 py-1 bg-purple-200 text-purple-800 rounded text-xs hover:bg-purple-300"
                    >
                      Debug Response Times
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Main Content */}
          {friends.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <LuUsers className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Collaborators Yet</h3>
              <p className="text-gray-600 mb-6">Start collaborating by adding friends and assigning tasks!</p>
              <button className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors">
                Add Collaborators
              </button>
            </div>
          ) : (
            <>
              {/* Quick Stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                      <LuUsers className="w-6 h-6 text-blue-600" />
                    </div>
                    <span className="text-2xl font-bold text-gray-900">{friends.length}</span>
                  </div>
                  <h3 className="font-semibold text-gray-900">Total Collaborators</h3>
                  <p className="text-sm text-gray-600">Active team members</p>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                      <LuAward className="w-6 h-6 text-green-600" />
                    </div>
                    <span className="text-2xl font-bold text-gray-900">
                      {getFilteredRankings().filter(r => r.collaborationScore >= 70).length}
                    </span>
                  </div>
                  <h3 className="font-semibold text-gray-900">Top Performers</h3>
                  <p className="text-sm text-gray-600">Score ≥ 70</p>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                      <LuZap className="w-6 h-6 text-yellow-600" />
                    </div>
                    <span className="text-2xl font-bold text-gray-900">
                      {getFilteredRankings().filter(r => r.averageResponseTime && r.averageResponseTime <= 8).length}
                    </span>
                  </div>
                  <h3 className="font-semibold text-gray-900">Fast Responders</h3>
                  <p className="text-sm text-gray-600">≤ 8 hours</p>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                      <LuShield className="w-6 h-6 text-red-600" />
                    </div>
                    <span className="text-2xl font-bold text-gray-900">
                      {getFilteredRankings().filter(r => r.freeRiderRisk === 'HIGH').length}
                    </span>
                  </div>
                  <h3 className="font-semibold text-gray-900">High Risk</h3>
                  <p className="text-sm text-gray-600">Needs attention</p>
                </div>
              </div>

              {/* Rankings Table */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100">
                  <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                    <LuTrendingUp className="w-5 h-5" />
                    Collaboration Rankings
                  </h2>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Rank</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Collaborator</th>
                        <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">Score</th>
                        <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">Reciprocity</th>
                        <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">Completion</th>
                        <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">Response Time</th>
                        <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">Activity</th>
                        <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">Risk Level</th>
                        <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {getFilteredRankings().map((collab) => {
                        const responseCategory = getResponseTimeCategory(collab.averageResponseTime);
                        return (
                          <tr key={collab.userId} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4">
                              <div className="flex items-center">
                                {collab.rank <= 3 ? (
                                  <span className="text-2xl">
                                    {collab.rank === 1 ? "🥇" : collab.rank === 2 ? "🥈" : "🥉"}
                                  </span>
                                ) : (
                                  <span className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm font-semibold text-gray-600">
                                    {collab.rank}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                                  {collab.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <div className="font-semibold text-gray-900">{collab.name}</div>
                                  <div className="text-sm text-gray-600">
                                    {collab.totalCollaborations} total interactions
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-center">
                              <div className="flex flex-col items-center">
                                <span className="text-2xl font-bold text-gray-900">{collab.collaborationScore}</span>
                                <div className="w-16 bg-gray-200 rounded-full h-2 mt-1">
                                  <div
                                    className={`h-2 rounded-full ${
                                      collab.collaborationScore >= 80 ? 'bg-green-500' :
                                      collab.collaborationScore >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                                    }`}
                                    style={{ width: `${collab.collaborationScore}%` }}
                                  ></div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-center">
                              <div className="flex flex-col items-center">
                                <span className="font-semibold text-gray-900">
                                  {(collab.reciprocityRatio * 100).toFixed(0)}%
                                </span>
                                <div className="w-12 bg-gray-200 rounded-full h-1.5 mt-1">
                                  <div
                                    className={`h-1.5 rounded-full ${
                                      collab.reciprocityRatio >= 0.6 ? 'bg-green-500' :
                                      collab.reciprocityRatio >= 0.3 ? 'bg-yellow-500' : 'bg-red-500'
                                    }`}
                                    style={{ width: `${collab.reciprocityRatio * 100}%` }}
                                  ></div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-center">
                              <div className="flex flex-col items-center">
                                <span className="font-semibold text-gray-900">
                                  {collab.completionRate.toFixed(0)}%
                                </span>
                                <div className="w-12 bg-gray-200 rounded-full h-1.5 mt-1">
                                  <div
                                    className={`h-1.5 rounded-full ${
                                      collab.completionRate >= 75 ? 'bg-green-500' :
                                      collab.completionRate >= 50 ? 'bg-yellow-500' : 'bg-red-500'
                                    }`}
                                    style={{ width: `${collab.completionRate}%` }}
                                  ></div>
                                </div>
                                {collab.completionDetails && (
                                  <div className="text-xs text-gray-500 mt-1">
                                    {collab.completionDetails.theirCompletion.completed}/{collab.tasksGiven} completed
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4 text-center">
                              <div className="flex flex-col items-center">
                                <span className="text-lg">{responseCategory.icon}</span>
                                <span className="text-sm font-medium text-gray-900">
                                  {formatResponseTime(collab.averageResponseTime)}
                                </span>
                                <span className={`text-xs px-2 py-1 rounded-full mt-1 ${
                                  responseCategory.color === 'green' ? 'bg-green-100 text-green-800' :
                                  responseCategory.color === 'blue' ? 'bg-blue-100 text-blue-800' :
                                  responseCategory.color === 'yellow' ? 'bg-yellow-100 text-yellow-800' :
                                  responseCategory.color === 'orange' ? 'bg-orange-100 text-orange-800' :
                                  responseCategory.color === 'red' ? 'bg-red-100 text-red-800' :
                                  'bg-gray-100 text-gray-800'
                                }`}>
                                  {responseCategory.category}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-center">
                              <div className="flex flex-col items-center">
                                <div className="flex items-center gap-1 mb-1">
                                  <LuMessageCircle className="w-3 h-3 text-blue-500" />
                                  <span className="text-xs font-medium text-gray-900">
                                    {collab.activityMetrics?.totalComments || 0}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1 mb-1">
                                  <span className="text-xs text-gray-600">📎</span>
                                  <span className="text-xs font-medium text-gray-900">
                                    {collab.activityMetrics?.totalAttachments || 0}
                                  </span>
                                </div>
                                <div className="text-xs text-gray-500">
                                  {collab.activityMetrics?.communicationScore || 0}% quality
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-center">
                              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                                collab.freeRiderRisk === 'LOW' ? 'bg-green-100 text-green-800' :
                                collab.freeRiderRisk === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-red-100 text-red-800'
                              }`}>
                                {collab.freeRiderRisk}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  onClick={() => handleFriendMessage(collab)}
                                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                  title="Send Message"
                                >
                                  <LuMessageCircle size={16} />
                                </button>
                                {collab.freeRiderRisk === 'HIGH' && (
                                  <button
                                    onClick={() => handleLimitCollaboration(collab)}
                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                    title="Limit Collaboration"
                                  >
                                    <LuUserX size={16} />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {getFilteredRankings().length === 0 && (
                  <div className="text-center py-12">
                    <LuFilter className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No Results Found</h3>
                    <p className="text-gray-600">Try adjusting your filter criteria</p>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CollaborationRanking;
