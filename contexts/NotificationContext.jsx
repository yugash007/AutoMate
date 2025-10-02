
import React, { createContext, useState, useContext, useCallback } from 'react';

const NotificationContext = createContext(undefined);

export const NotificationProvider= ({ children }) => {
  const [notification, setNotification] = useState(null);

  const showNotification = useCallback((title, message, persistent = false) => {
    setNotification({ id: Date.now(), title, message, persistent });
  }, []);

  const hideNotification = useCallback(() => {
    setNotification(null);
  }, []);

  return (
    <NotificationContext.Provider value={{ notification, showNotification, hideNotification }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};
