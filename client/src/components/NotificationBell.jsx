import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X } from 'lucide-react';
import { useSocket } from '../context/SocketContext';
import { formatDistanceToNow } from 'date-fns';

const NotificationBell = () => {
  const { notifications, clearNotification, clearAllNotifications } = useSocket();
  const [isOpen, setIsOpen] = useState(false);
  const unreadCount = notifications.length;

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-dark-text hover:text-blue-400 transition-colors"
      >
        <Bell className="w-6 h-6" />
        {unreadCount > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </motion.span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className="absolute right-0 mt-2 w-80 bg-dark-surface border border-dark-border rounded-lg shadow-2xl z-50 max-h-96 overflow-hidden"
            >
              <div className="p-4 border-b border-dark-border flex items-center justify-between">
                <h3 className="font-semibold text-dark-text">
                  Notifications ({unreadCount})
                </h3>
                {unreadCount > 0 && (
                  <button
                    onClick={clearAllNotifications}
                    className="text-xs text-blue-400 hover:text-blue-300"
                  >
                    Clear all
                  </button>
                )}
              </div>

              <div className="overflow-y-auto max-h-80">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-dark-muted">
                    <Bell className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>No notifications</p>
                  </div>
                ) : (
                  <div className="divide-y divide-dark-border">
                    {notifications.map((notification) => (
                      <motion.div
                        key={notification.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="p-4 hover:bg-dark-card transition-colors"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <p className="text-sm font-medium text-dark-text mb-1">
                              {notification.subscription?.name}
                            </p>
                            <p className="text-xs text-dark-muted mb-2">
                              {notification.message}
                            </p>
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-dark-muted">
                                {formatDistanceToNow(notification.timestamp, {
                                  addSuffix: true,
                                })}
                              </span>
                              {notification.subscription?.daysUntilDue !==
                                undefined && (
                                <span
                                  className={`text-xs px-2 py-1 rounded ${
                                    notification.subscription.daysUntilDue === 0
                                      ? 'bg-red-500/20 text-red-400'
                                      : notification.subscription
                                          .daysUntilDue <= 1
                                        ? 'bg-orange-500/20 text-orange-400'
                                        : 'bg-yellow-500/20 text-yellow-400'
                                  }`}
                                >
                                  {notification.subscription.daysUntilDue === 0
                                    ? 'Due today'
                                    : `${notification.subscription.daysUntilDue} day${
                                        notification.subscription.daysUntilDue > 1
                                          ? 's'
                                          : ''
                                      } left`}
                                </span>
                              )}
                            </div>
                          </div>
                          <button
                            onClick={() => clearNotification(notification.id)}
                            className="ml-2 text-dark-muted hover:text-dark-text"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NotificationBell;
