import React from "react";
import "./UserGallery.css"; // for animation styles

const UserGallery = ({ xp, level, badges }) => {
  const xpPercentage = Math.min((xp % 1000) / 1000 * 100, 100); // Assume 1000 XP per level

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

  return (
    <div className="mt-6">
      <h3 className="text-lg font-semibold mb-2">Progress</h3>
      <div className="mb-4">
        <div className="flex justify-between text-sm mb-1">
          <span>Level {level}</span>
          <span>{xp} XP</span>
        </div>
        <div className="w-full bg-gray-200 h-4 rounded-full overflow-hidden">
          <div
            className="h-full bg-green-500 transition-all duration-700"
            style={{ width: `${xpPercentage}%` }}
          />
        </div>
      </div>

      <h3 className="text-lg font-semibold mt-4 mb-2">Badges</h3>
      <div className="grid grid-cols-4 gap-4">
        {badges.map((badge, index) => {
          // Handle both string badges and object badges
          const badgeName = typeof badge === 'string' ? badge : badge.name;
          const isUnlocked = typeof badge === 'string' ? true : badge.unlocked;

          return (
            <div
              key={index}
              className={`badge-card ${isUnlocked ? "unlocked" : "locked"} text-center`}
              title={badgeName}
            >
              <div className={`w-12 h-12 mx-auto mb-1 rounded-lg bg-gradient-to-br from-blue-100 to-purple-100 border border-blue-200 flex items-center justify-center text-lg ${!isUnlocked ? "grayscale opacity-50" : ""}`}>
                {getBadgeEmoji(badgeName)}
              </div>
              <p className="text-xs text-center">{badgeName}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default UserGallery;
