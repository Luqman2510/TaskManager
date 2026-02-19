import React, { createContext, useContext, useState } from "react";
import clsx from "clsx";

// Create context
const TabsContext = createContext();

export const Tabs = ({ defaultValue, onValueChange, className, children }) => {
  const [active, setActive] = useState(defaultValue);

  const handleChange = (value) => {
    setActive(value);
    if (onValueChange) onValueChange(value);
  };

  return (
    <TabsContext.Provider value={{ active, onChange: handleChange }}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  );
};

export const TabsList = ({ children, className }) => {
  return <div className={clsx("flex", className)}>{children}</div>;
};

export const TabsTrigger = ({ value, children, className }) => {
  const { active, onChange } = useContext(TabsContext);
  const isActive = active === value;

  return (
    <button
      onClick={() => onChange(value)}
      className={clsx(
        "px-4 py-2 rounded font-medium transition",
        isActive
          ? "bg-blue-600 text-white shadow"
          : "bg-gray-100 text-gray-600 hover:bg-gray-200",
        className
      )}
    >
      {children}
    </button>
  );
};

export const TabsContent = ({ value, children, className }) => {
  const { active } = useContext(TabsContext);
  if (active !== value) return null;

  return <div className={className}>{children}</div>;
};
