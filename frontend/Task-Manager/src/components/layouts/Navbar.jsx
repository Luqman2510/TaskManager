import React, { useState, useContext } from "react";
import { HiOutlineMenu, HiOutlineX } from "react-icons/hi";
import {
  LuLogOut,
  LuSettings,
  LuBell,
  LuUser,
  LuChevronDown,
  LuCrown,
  LuZap
} from "react-icons/lu";
import { UserContext } from "../../context/userContext";
import { useNavigate } from "react-router-dom";
import SideMenu from "./SideMenu";
import NotificationBell from "../Notifications/NotificationBell";

const Navbar = ({ activeMenu }) => {
  const [openSideMenu, setOpenSideMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const { user, clearUser } = useContext(UserContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    clearUser();
    navigate("/login");
  };

  return (
    <div className="flex items-center justify-between bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl border-b border-gray-200/30 dark:border-gray-700/50 py-4 px-7 sticky top-0 z-30 shadow-sm dark:shadow-gray-900/20">
      {/* Left Section - Mobile Menu + Logo */}
      <div className="flex items-center gap-4">
        <button
          className="block lg:hidden text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200"
          onClick={() => setOpenSideMenu(!openSideMenu)}
        >
          {openSideMenu ? (
            <HiOutlineX className="text-xl" />
          ) : (
            <HiOutlineMenu className="text-xl" />
          )}
        </button>

        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 dark:from-blue-400 dark:to-blue-500 rounded-xl flex items-center justify-center shadow-lg">
            <span className="text-white font-bold text-sm">TM</span>
          </div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white hidden sm:block">Task Manager</h2>
        </div>
      </div>

      {/* Right Section - User Profile */}
      {user && (
        <div className="flex items-center gap-4">
          {/* Notifications */}
          <NotificationBell />

          {/* User Menu */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200 group"
            >
              <img
                src={user.profileImageUrl || "/default-user.png"}
                alt={user.name}
                className="w-8 h-8 rounded-lg object-cover border border-gray-200"
              />
              <div className="hidden md:block text-left">
                <p className="text-sm font-semibold text-gray-900 dark:text-white">{user.name}</p>
                <div className="flex items-center gap-2">
                  <LuCrown className="w-3 h-3 text-blue-500" />
                  <span className="text-xs text-gray-600 dark:text-gray-400">Level {user.level || 1}</span>
                </div>
              </div>
              <LuChevronDown className={`w-4 h-4 text-gray-500 dark:text-gray-400 transition-transform duration-200 ${showUserMenu ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu */}
            {showUserMenu && (
              <div className="absolute right-0 top-full mt-2 w-64 bg-white/95 dark:bg-gray-800/95 backdrop-blur-xl rounded-2xl shadow-xl dark:shadow-2xl border border-gray-200/50 dark:border-gray-600/50 py-2 z-50">
                {/* User Info */}
                <div className="px-4 py-3 border-b border-gray-200/50">
                  <div className="flex items-center gap-3">
                    <img
                      src={user.profileImageUrl || "/default-user.png"}
                      alt={user.name}
                      className="w-12 h-12 rounded-xl object-cover border-2 border-gray-200"
                    />
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">{user.name}</p>
                      <p className="text-sm text-gray-600">{user.email}</p>
                      <div className="flex items-center gap-4 mt-1">
                        <div className="flex items-center gap-1">
                          <LuCrown className="w-3 h-3 text-blue-500" />
                          <span className="text-xs text-gray-600">Level {user.level || 1}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <LuZap className="w-3 h-3 text-purple-500" />
                          <span className="text-xs text-gray-600">{user.points || 0} XP</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Menu Items */}
                <div className="py-2">
                  <button
                    onClick={() => {
                      navigate("/user/gallery");
                      setShowUserMenu(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200"
                  >
                    <LuUser className="w-4 h-4" />
                    <span className="text-sm">View Profile</span>
                  </button>

                  <button
                    onClick={() => {
                      navigate("/user/settings");
                      setShowUserMenu(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200"
                  >
                    <LuSettings className="w-4 h-4" />
                    <span className="text-sm">Settings</span>
                  </button>
                </div>

                {/* Sign Out */}
                <div className="border-t border-gray-200/50 dark:border-gray-700/50 pt-2">
                  <button
                    onClick={() => {
                      handleLogout();
                      setShowUserMenu(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2 text-red-600 hover:bg-red-50 transition-all duration-200"
                  >
                    <LuLogOut className="w-4 h-4" />
                    <span className="text-sm font-medium">Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile Side Menu */}
      {openSideMenu && (
        <div className="fixed top-[73px] left-0 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl lg:hidden z-40">
          <SideMenu activeMenu={activeMenu} />
        </div>
      )}
    </div>
  );
};

export default Navbar;
