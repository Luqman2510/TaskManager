import React, { useState } from 'react';
import { LuCheck, LuSquare } from 'react-icons/lu';
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPaths';
import { toast } from 'react-toastify';

const PersonalSubtaskItem = ({
  subtask,
  subtaskIndex,
  taskId,
  onUpdate,
  task
}) => {
  const [isUpdating, setIsUpdating] = useState(false);

  const toggleCompletion = async () => {
    if (isUpdating) return;

    setIsUpdating(true);
    try {
      // Create updated todoChecklist array
      const updatedTodoChecklist = [...task.todoChecklist];
      updatedTodoChecklist[subtaskIndex] = {
        ...updatedTodoChecklist[subtaskIndex],
        completed: !subtask.completed
      };

      const response = await axiosInstance.put(
        API_PATHS.TASKS.UPDATE_TODO_CHECKLIST(taskId),
        { todoChecklist: updatedTodoChecklist }
      );

      if (response.data) {
        onUpdate(response.data.task);
        toast.success(
          subtask.completed
            ? 'Subtask marked as incomplete'
            : 'Subtask completed!'
        );
      }
    } catch (error) {
      console.error('Error updating subtask:', error);
      toast.error('Failed to update subtask');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50/50 transition-colors duration-200 rounded-lg">
      {/* Simple Checkbox */}
      <button
        onClick={toggleCompletion}
        disabled={isUpdating}
        className={`flex items-center justify-center w-5 h-5 rounded-md border-2 transition-all duration-200 ${
          subtask.completed
            ? 'bg-green-500 border-green-500 text-white hover:bg-green-600'
            : 'border-gray-300 hover:border-green-400 hover:bg-green-50'
        } ${isUpdating ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
      >
        {subtask.completed && <LuCheck className="w-3 h-3" />}
        {!subtask.completed && <LuSquare className="w-3 h-3 opacity-0" />}
      </button>

      {/* Subtask Text */}
      <span className={`flex-1 transition-all duration-200 ${
        subtask.completed
          ? 'text-gray-500 line-through'
          : 'text-gray-900'
      }`}>
        {subtask.text}
      </span>

      {/* Completion Status */}
      {subtask.completed && (
        <span className="text-xs text-green-600 font-medium bg-green-50 px-2 py-1 rounded-full">
          ✓ Done
        </span>
      )}
    </div>
  );
};

export default PersonalSubtaskItem;
