import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import { toast } from "react-toastify";
import { ArrowLeft } from "lucide-react";
import "../../components/Gallery/UserGallery.css"; // Import the CSS for animation

const UserProfile = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [userInfo, setUserInfo] = useState(null);
  const [isFriend, setIsFriend] = useState(false);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [friends, setFriends] = useState([]);

  // Get appropriate emoji for badge based on name
  const getBadgeEmoji = (badgeName) => {
    const emojiMap = {
      "First Friend": "👥",
      "Profile Pioneer": "👤",
      "Task Initiate": "📝",
      "Swift Finisher": "⚡",
      "Detail Detective": "🔍",
      "Priority Master": "⭐",
      "Connection Creator": "🤝",
      "Team Harmonizer": "🎵",
      "Social Catalyst": "🌟",
      "Daily Dedicated": "📅",
      "Weekly Warrior": "🗓️",
      "Streak Specialist": "🔥",
      "Consistency Champion": "💪",
      "Project Pioneer": "🚀",
      "Milestone Achiever": "🎯",
      "Grand Architect": "🏗️",
      "Feature Explorer": "🧭",
      "Skill Sharpener": "🎓",
      "Level Up": "📈"
    };
    return emojiMap[badgeName] || "🏆";
  };

  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const res = await axiosInstance.get("/api/auth/profile");
        setCurrentUserId(res.data._id);
        setFriends(res.data.friends || []);
      } catch (err) {
        toast.error("Failed to fetch current user.");
      }
    };
    fetchCurrentUser();
  }, []);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axiosInstance.get(API_PATHS.USERS.GET_USER_BY_ID(userId));
        setUserInfo(res.data);
        setIsFriend(friends.some(friend => friend._id === userId));
      } catch (err) {
        toast.error("Failed to fetch user.");
      }
    };
    if (userId) fetchUser();
  }, [userId, friends]);

  const handleAddFriend = async () => {
    try {
      await axiosInstance.post(`/api/users/add-friend/${userId}`);
      setIsFriend(true);
      toast.success("Friend added!");
    } catch (error) {
      toast.error("Failed to add friend.");
    }
  };

  const handleRemoveFriend = async () => {
    try {
      await axiosInstance.post(`/api/users/remove-friend/${userId}`);
      setIsFriend(false);
      toast.success("Friend removed!");
    } catch (error) {
      toast.error("Failed to remove friend.");
    }
  };

  if (!userInfo) return <div>Loading...</div>;

  const level = userInfo.level || 1;
  const points = userInfo.points || 0;
  const badges = userInfo.badges || [];
  const progressPercent = Math.min((points % 100) / 100 * 100, 100);

  return (
    <DashboardLayout activeMenu="Team Members">
      <div className="max-w-xl mx-auto mt-10 bg-white rounded-xl shadow-md p-6 relative">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-sm text-gray-700 hover:text-blue-600 transition absolute top-4 left-4"
        >
          <ArrowLeft size={18} className="mr-1" />
          Back
        </button>

        <div className="text-center mt-8">
          <img
            src={userInfo.profileImageUrl || "/default-user.png"}
            className="w-24 h-24 rounded-full mx-auto object-cover mb-3"
            alt="Profile"
          />
          <h2 className="text-2xl font-bold">{userInfo.name}</h2>
          <p className="text-sm text-gray-500">{userInfo.email}</p>

          {/* Gamification Section */}
          <div className="mt-5 text-sm text-gray-700 text-left">
            <div className="mb-2">
              <p><strong>Level:</strong> {level}</p>
              <div className="w-full bg-gray-200 h-3 rounded-full mt-1">
                <div
                  className="h-full bg-green-500 rounded-full transition-all duration-700"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <p className="text-right text-xs mt-1 text-gray-500">{points} / 100 XP</p>
            </div>

            <div className="mt-4">
              <p className="font-semibold">Badges:</p>
              {badges.length > 0 ? (
                <div className="grid grid-cols-4 gap-3 mt-2">
                  {badges.map((badge, i) => {
                    // Handle both string badges and object badges
                    const badgeName = typeof badge === 'string' ? badge : badge.name;
                    return (
                      <div key={i} className="badge-card unlocked text-center">
                        <div className="w-10 h-10 mx-auto mb-1 rounded-lg bg-gradient-to-br from-blue-100 to-purple-100 border border-blue-200 flex items-center justify-center text-lg">
                          {getBadgeEmoji(badgeName)}
                        </div>
                        <p className="text-[11px] text-center">{badgeName}</p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-gray-500">No badges yet.</p>
              )}
            </div>
          </div>
        </div>

        {userInfo._id !== currentUserId && (
          <div className="mt-6 text-center">
            {isFriend ? (
              <button
                onClick={handleRemoveFriend}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
              >
                ❌ Remove Friend
              </button>
            ) : (
              <button
                onClick={handleAddFriend}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
              >
                ➕ Add Friend
              </button>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default UserProfile;
