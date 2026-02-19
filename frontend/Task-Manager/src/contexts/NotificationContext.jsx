import React, { createContext, useContext, useRef } from 'react';

const NotificationContext = createContext();

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

export const NotificationProvider = ({ children }) => {
  const refreshNotificationsRef = useRef(null);

  const setRefreshFunction = (refreshFn) => {
    refreshNotificationsRef.current = refreshFn;
  };

  const refreshNotifications = () => {
    if (refreshNotificationsRef.current) {
      refreshNotificationsRef.current();
    }
  };

  const value = {
    setRefreshFunction,
    refreshNotifications,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};
