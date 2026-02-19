import React from "react";

export const Progress = ({ value, className }) => {
  const percentage = Math.min(Math.max(value, 0), 100); // Clamp between 0–100
  return (
    <div className={`w-full h-3 bg-gray-200 rounded-full overflow-hidden ${className}`}>
      <div
        className="h-full bg-blue-500 transition-all duration-300"
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
};
