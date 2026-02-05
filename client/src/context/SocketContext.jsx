import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { toast } from 'sonner';

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    // FIX 1: Detect User ID properly (Mongoose uses _id)
    const currentUserId = user?._id || user?.id;

    if (isAuthenticated && currentUserId) {
      console.log('Initiating Socket connection for:', currentUserId);

      // Connect to Socket.io server
      const newSocket = io('http://localhost:5000', {
        auth: {
          userId: currentUserId, // This MUST match the key in server.js
        },
        withCredentials: true,
      });

      newSocket.on('connect', () => {
        console.log('Connected to server. Socket ID:', newSocket.id);
      });

      // FIX 2: Event name changed to 'notification' to match cronService.js
      newSocket.on('notification', (data) => {
        const notification = {
          id: Date.now(),
          type: 'subscription-due',
          ...data,
          timestamp: new Date(),
        };

        setNotifications((prev) => [notification, ...prev]);

        // Show toast notification
        toast.warning(data.message, {
          duration: 10000,
          description: data.subscriptionName ? `Service: ${data.subscriptionName}` : '',
        });
      });

      // Listen for subscription refresh
      newSocket.on('subscription-refresh', () => {
        window.dispatchEvent(new CustomEvent('subscription-refresh'));
      });

      newSocket.on('disconnect', () => {
        console.log('Disconnected from server');
      });

      setSocket(newSocket);

      return () => {
        newSocket.close();
      };
    } else {
      console.log('Socket skip: User not authenticated or ID missing');
    }
    // FIX 3: Added both ID possibilities to dependencies
  }, [isAuthenticated, user?._id, user?.id]);

  const clearNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  const value = {
    socket,
    notifications,
    clearNotification,
    clearAllNotifications,
  };

  return (
    <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
  );
};