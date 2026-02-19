import Task from "../models/Task.js";
import User from "../models/User.js";
import NotificationService from "../utils/notificationService.js";
import { missions, badges } from "../data/gamificationData.js";

// @desc    Get all users (members with task counts)
// @route   GET /api/users/
// @access  Private (any authenticated user)
const getUsers = async (req, res) => {
  try {
    const users = await User.find({ role: "member" }).select("-password");

    // Add task counts to each user
    const usersWithTaskCounts = await Promise.all(
      users.map(async (user) => {
        const pendingTasks = await Task.countDocuments({
          assignedTo: user._id,
          status: "Pending",
        });
        const inProgressTasks = await Task.countDocuments({
          assignedTo: user._id,
          status: "In Progress",
        });
        const completedTasks = await Task.countDocuments({
          assignedTo: user._id,
          status: "Completed",
        });

        return {
          ...user._doc, // Include all existing user data
          pendingTasks,
          inProgressTasks,
          completedTasks,
        };
      })
    );

    res.json(usersWithTaskCounts);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Private (any authenticated user)
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

 const addFriend = async (req, res) => {
  // This endpoint is deprecated - use friend request system instead
  return res.status(410).json({
    message: "This endpoint is deprecated. Please use the friend request system: POST /api/friend-requests/send/:userId",
    newEndpoint: "/api/friend-requests/send/:userId"
  });
};

const removeFriend = async (req, res) => {
  const { userId } = req.params;
  const currentUser = await User.findById(req.user._id);

  currentUser.friends = currentUser.friends.filter(id => id.toString() !== userId);
  await currentUser.save();

  res.status(200).json({ message: "Friend removed successfully." });
};


// ✅ GET /api/users/friends
const getFriends = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate({
        path: "friends",
        select: "-password", // Hide passwords
      });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(user.friends); // Return full friend objects
  } catch (error) {
    console.error("getFriends error:", error.message);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};


// @desc    Get users by Team ID
// @route   GET /api/users/team/:teamId
// @access  Private (any authenticated user)
const getUsersByTeam = async (req, res) => {
  try {
    const users = await User.find({
      role: "member",
      team: req.params.teamId,
    }).select("-password");

    // Add task counts to each user
    const usersWithTaskCounts = await Promise.all(
      users.map(async (user) => {
        const pendingTasks = await Task.countDocuments({
          assignedTo: user._id,
          status: "Pending",
        });
        const inProgressTasks = await Task.countDocuments({
          assignedTo: user._id,
          status: "In Progress",
        });
        const completedTasks = await Task.countDocuments({
          assignedTo: user._id,
          status: "Completed",
        });

        return {
          ...user._doc,
          pendingTasks,
          inProgressTasks,
          completedTasks,
        };
      })
    );

    res.json(usersWithTaskCounts);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Helper function to check and complete the "Make a Friend" mission
const checkAndCompleteFirstFriendMission = async (userId) => {
  try {
    const user = await User.findById(userId);
    if (!user) return;

    // Find the "Make a Friend" mission (id: 3)
    const firstFriendMission = missions.find(m => m.id === 3);
    if (!firstFriendMission) return;

    // Check if mission is already completed
    const missionIdStr = firstFriendMission.id.toString();
    if (user.completedMissions?.includes(missionIdStr)) {
      console.log('First friend mission already completed');
      return;
    }

    // Initialize arrays if they don't exist
    if (!user.completedMissions) user.completedMissions = [];
    if (!user.badges) user.badges = [];
    if (!user.points) user.points = 0;

    const oldLevel = user.level || 1;

    // Award mission points
    user.points += firstFriendMission.points;

    // Calculate new level
    const newLevel = Math.floor(user.points / 100) + 1;
    user.level = newLevel;

    // Mark mission as completed
    user.completedMissions.push(missionIdStr);

    // Award the "First Friend" badge
    const firstFriendBadge = badges.find(b => b.name === firstFriendMission.badgeName);
    let badgeAwarded = null;

    if (firstFriendBadge && !user.badges.includes(firstFriendBadge.name)) {
      user.badges.push(firstFriendBadge.name);
      badgeAwarded = firstFriendBadge.name;
      console.log('First Friend badge awarded:', firstFriendBadge.name);
    }

    await user.save();

    // Create notifications for gamification events
    try {
      // Mission completed notification
      await NotificationService.createGamificationNotification(userId, "MISSION_COMPLETED", {
        missionTitle: firstFriendMission.title,
        missionDescription: firstFriendMission.description,
        pointsAwarded: firstFriendMission.points,
        totalPoints: user.points
      });

      // Badge earned notification (this will trigger email if enabled)
      if (badgeAwarded) {
        await NotificationService.createGamificationNotification(userId, "BADGE_EARNED", {
          badgeName: badgeAwarded,
          badgeDescription: firstFriendBadge.description,
          badgeRarity: firstFriendBadge.rarity
        });
      }

      // Level up notification
      if (newLevel > oldLevel) {
        await NotificationService.createGamificationNotification(userId, "LEVEL_UP", {
          oldLevel: oldLevel,
          newLevel: newLevel,
          totalPoints: user.points
        });
      }

      console.log('✅ First friend mission completed automatically:', {
        points: user.points,
        level: user.level,
        badgeAwarded: badgeAwarded
      });
    } catch (notificationError) {
      console.error('❌ Error creating first friend mission notifications:', notificationError);
    }
  } catch (error) {
    console.error('❌ Error completing first friend mission:', error);
  }
};

export { getUsers, getUserById, getUsersByTeam, addFriend, removeFriend, getFriends, checkAndCompleteFirstFriendMission };
