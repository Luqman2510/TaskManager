import React, { useEffect, useState, useContext } from "react";
import { API_PATHS } from "../../utils/apiPaths";
import axiosInstance from "../../utils/axiosInstance";
import { LuUsers } from "react-icons/lu";
import Modal from "../Modal";
import AvatarGroup from "../AvatarGroup";
import { UserContext } from "../../context/userContext";

const SelectUsers = ({ selectedUsers, setSelectedUsers }) => {
  const { user } = useContext(UserContext); // Get current user
  const [allUsers, setAllUsers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tempSelectedUsers, setTempSelectedUsers] = useState([]);

  const getFriends = async () => {
    try {
      const response = await axiosInstance.get(API_PATHS.USERS.GET_FRIENDS);
      if (response.data?.length > 0) {
        // Filter out current user from friends list (just in case)
        const filteredFriends = response.data.filter(friend => friend._id !== user?._id);
        setAllUsers(filteredFriends);
      }
    } catch (error) {
      console.error("Error fetching friends:", error);
    }
  };

  const toggleUserSelection = (userId) => {
    setTempSelectedUsers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  const handleAssign = () => {
    setSelectedUsers(tempSelectedUsers);
    setIsModalOpen(false);
  };

  const selectedUserAvatars = allUsers
    .filter((user) => selectedUsers.includes(user._id))
    .map((user) => user.profileImageUrl);

  useEffect(() => {
    if (user) {
      getFriends();
    }
  }, [user]);

  useEffect(() => {
    if (selectedUsers.length === 0) {
      setTempSelectedUsers([]);
    }

    return () => {};
  }, [selectedUsers]);

  return (
    <div className="space-y-4 mt-2">
      {selectedUserAvatars.length === 0 && (
        <button
          className="flex items-center gap-3 text-[12px] font-medium text-orange-700 hover:text-orange-800 bg-orange-50 hover:bg-orange-100 px-4 py-1.5 rounded-lg border border-orange-200 hover:border-orange-300 cursor-pointer transition-all duration-200"
          onClick={() => setIsModalOpen(true)}
        >
          <LuUsers className="text-sm" /> Assign to Friends
        </button>
      )}

      {selectedUserAvatars.length > 0 && (
        <div className="cursor-pointer" onClick={() => setIsModalOpen(true)}>
          <AvatarGroup avatars={selectedUserAvatars} maxVisible={3} />
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={`Select Friends ${tempSelectedUsers.length > 0 ? `(${tempSelectedUsers.length} selected)` : ''}`}
      >
        <div className="h-[60vh] overflow-y-auto">
          {allUsers.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500 text-sm">
                No friends available. Add friends first to assign tasks to them.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-2">
              {allUsers.map((user) => {
                const isSelected = tempSelectedUsers.includes(user._id);
                return (
                  <div
                    key={user._id}
                    className={`relative flex flex-col items-center p-4 rounded-lg border-2 hover:shadow-md transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? 'bg-orange-100 border-orange-300 shadow-md'
                        : 'bg-white border-gray-200 hover:bg-orange-50 hover:border-orange-200'
                    }`}
                    onClick={() => toggleUserSelection(user._id)}
                  >
                    {/* Checkbox in top-right corner */}
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleUserSelection(user._id)}
                      className="absolute top-3 right-3 w-4 h-4 text-orange-600 bg-white border-2 border-orange-300 rounded-sm outline-none focus:ring-2 focus:ring-orange-200 accent-orange-600"
                    />

                    {/* Profile Image */}
                    <img
                      src={user.profileImageUrl}
                      alt={user.name}
                      className={`w-16 h-16 rounded-full border-3 transition-all duration-200 mb-3 ${
                        isSelected ? 'border-orange-400' : 'border-gray-300 hover:border-orange-300'
                      }`}
                    />

                    {/* User Info */}
                    <div className="text-center">
                      <p className={`font-medium text-sm transition-colors duration-200 ${
                        isSelected ? 'text-orange-800' : 'text-black'
                      }`}>
                        {user.name}
                      </p>
                      <p className={`text-xs mt-1 transition-colors duration-200 ${
                        isSelected ? 'text-orange-600' : 'text-gray-600'
                      }`}>
                        {user.email}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

         <div className="flex justify-end gap-4 pt-4">
          <button
            className="flex items-center gap-3 text-[12px] font-medium text-gray-700 hover:text-gray-800 bg-gray-50 hover:bg-gray-100 px-4 py-1.5 rounded-lg border border-gray-200 hover:border-gray-300 cursor-pointer transition-all duration-200"
            onClick={() => setIsModalOpen(false)}
          >
            CANCEL
          </button>
          <button
            className="flex items-center gap-3 text-[12px] font-medium text-white hover:text-orange-50 bg-orange-600 hover:bg-orange-700 px-4 py-1.5 rounded-lg border border-orange-600 hover:border-orange-700 cursor-pointer transition-all duration-200 shadow-md hover:shadow-lg"
            onClick={handleAssign}
          >
            DONE
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default SelectUsers;
