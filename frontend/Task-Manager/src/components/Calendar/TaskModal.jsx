import React from "react";

const TaskModal = ({ task, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-40 flex items-center justify-center">
      <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
        <h2 className="text-xl font-bold mb-2">{task.title}</h2>
        <p className="text-sm text-gray-600 mb-4">{task.description}</p>
        <div className="mb-2">
          <strong>Status:</strong> {task.status}
        </div>
        <div className="mb-2">
          <strong>Priority:</strong> {task.priority}
        </div>
        <div className="mb-4">
          <strong>Due Date:</strong> {new Date(task.dueDate).toLocaleDateString()}
        </div>
        <button
          className="mt-2 px-4 py-2 bg-blue-500 text-white rounded"
          onClick={onClose}
        >
          Close
        </button>
      </div>
    </div>
  );
};

export default TaskModal;
