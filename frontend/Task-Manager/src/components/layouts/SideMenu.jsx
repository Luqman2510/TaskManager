import React, { useContext, useEffect, useState } from "react";
import { SIDE_MENU_DATA } from "../../utils/data"; // Use only user menu data
import { UserContext } from "../../context/userContext";
import { useNavigate } from "react-router-dom";
import {
  LuLogOut,
  LuSettings,
  LuBell,
  LuChevronRight,
  LuCrown,
  LuZap
} from "react-icons/lu";

const SideMenu = ({ activeMenu }) => {
  const { user, clearUser } = useContext(UserContext);
  const [sideMenuData, setSideMenuData] = useState([]);
  const navigate = useNavigate();

  const handleClick = (route) => {
    if (route === "logout") {
      handleLogout();
      return;
    }

    navigate(route);
  };

  const handleLogout = () => {
    localStorage.clear();
    clearUser();
    navigate("/login");
  };

  useEffect(() => {
    if (user) {
      setSideMenuData(SIDE_MENU_DATA); // Always use user data
    }
  }, [user]);

  return (
    <div className="w-72 h-[calc(100vh-61px)] bg-gradient-to-b from-gray-50/80 via-white/90 to-gray-50/80 dark:from-gray-800/80 dark:via-gray-900/90 dark:to-gray-800/80 backdrop-blur-xl border-r border-gray-200/30 dark:border-gray-700/50 sticky top-[61px] z-20 shadow-lg dark:shadow-2xl overflow-y-auto">
      <div className="flex flex-col h-full">
        {/* User Profile Section */}
        <div className="p-6 border-b border-gray-200/30 dark:border-gray-700/50 flex-shrink-0">
        <div className="flex flex-col items-center text-center">
          <div className="relative mb-4">
            <img
              src={user?.profileImageUrl || "/default-user.png"}
              alt="Profile Image"
              className="w-24 h-24 rounded-2xl object-cover border-4 border-white dark:border-gray-700 shadow-lg"
            />
            {/* Online Status Indicator */}
            <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 border-3 border-white dark:border-gray-700 rounded-full flex items-center justify-center">
              <div className="w-2 h-2 bg-white rounded-full"></div>
            </div>
          </div>

          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
            {user?.name || "User"}
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{user?.email || ""}</p>

          {/* User Stats */}
          <div className="flex items-center gap-4 mb-4">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-100 dark:bg-blue-900/30 rounded-xl">
              <LuCrown className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span className="text-sm font-semibold text-blue-700 dark:text-blue-300">Level {user?.level || 1}</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-purple-100 dark:bg-purple-900/30 rounded-xl">
              <LuZap className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              <span className="text-sm font-semibold text-purple-700 dark:text-purple-300">{user?.points || 0} XP</span>
            </div>
          </div>


        </div>
        </div>

        {/* Navigation Menu */}
        <div className="flex-1 px-4 pt-2 pb-4 overflow-y-auto">
          <div className="space-y-2">
          {sideMenuData.map((item, index) => {
            const isActive = activeMenu === item.label;
            return (
              <button
                key={`menu_${index}`}
                className={`w-full group flex items-center justify-between p-4 rounded-2xl transition-all duration-200 ${
                  isActive
                    ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/25"
                    : "text-gray-700 dark:text-gray-300 hover:bg-gray-100/80 dark:hover:bg-gray-700/50 hover:text-gray-900 dark:hover:text-white"
                }`}
                onClick={() => handleClick(item.path)}
              >
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-xl transition-all duration-200 ${
                    isActive
                      ? "bg-white/20"
                      : "bg-gray-100 dark:bg-gray-600/50 group-hover:bg-gray-200 dark:group-hover:bg-gray-600"
                  }`}>
                    <item.icon className={`w-5 h-5 ${
                      isActive ? "text-white" : "text-gray-600 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-300"
                    }`} />
                  </div>
                  <span className="font-medium">{item.label}</span>
                </div>
                <LuChevronRight className={`w-4 h-4 transition-all duration-200 ${
                  isActive
                    ? "text-white/70 transform rotate-90"
                    : "text-gray-400 dark:text-gray-500 group-hover:text-gray-600 dark:group-hover:text-gray-400 group-hover:translate-x-1"
                }`} />
              </button>
            );
          })}
          </div>
        </div>

        {/* Footer */}
        <div className="flex-shrink-0 p-4 border-t border-gray-200/30 dark:border-gray-700/50">
          <div className="text-center">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Task Manager Pro</p>
            <p className="text-xs text-gray-400 dark:text-gray-500">Version 2.0.1</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SideMenu;
