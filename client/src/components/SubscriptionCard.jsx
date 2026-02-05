import { motion } from 'framer-motion';
import { Calendar, DollarSign, Tag, MoreVertical } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { useState } from 'react';

const SubscriptionCard = ({ subscription, onEdit, onDelete, onMarkPaid }) => {
  const [showMenu, setShowMenu] = useState(false);
  const nextDate = new Date(subscription.nextBillingDate);
  const daysUntilDue = Math.ceil(
    (nextDate - new Date()) / (1000 * 60 * 60 * 24)
  );

  const getStatusColor = () => {
    if (daysUntilDue < 0) return 'bg-red-500/20 text-red-400 border-red-500/30';
    if (daysUntilDue === 0) return 'bg-red-500/20 text-red-400 border-red-500/30';
    if (daysUntilDue <= 3) return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
    if (daysUntilDue <= 7) return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
    return 'bg-green-500/20 text-green-400 border-green-500/30';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-dark-surface border border-dark-border rounded-xl p-6 hover:border-blue-500/50 transition-all relative"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-semibold text-dark-text mb-2">
            {subscription.name}
          </h3>
          <div className="flex items-center gap-4 text-sm text-dark-muted">
            <div className="flex items-center gap-1">
              <DollarSign className="w-4 h-4" />
              <span className="font-semibold text-dark-text">
                {subscription.currency} {subscription.price}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <Tag className="w-4 h-4" />
              <span>{subscription.category}</span>
            </div>
          </div>
        </div>
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-2 hover:bg-dark-card rounded-lg transition-colors"
          >
            <MoreVertical className="w-5 h-5 text-dark-muted" />
          </button>
          {showMenu && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setShowMenu(false)}
              />
              <div className="absolute right-0 mt-2 w-48 bg-dark-card border border-dark-border rounded-lg shadow-xl z-20">
                <button
                  onClick={() => {
                    onEdit(subscription);
                    setShowMenu(false);
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-dark-text hover:bg-dark-surface transition-colors"
                >
                  Edit
                </button>
                <button
                  onClick={() => {
                    onMarkPaid(subscription._id);
                    setShowMenu(false);
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-dark-text hover:bg-dark-surface transition-colors"
                >
                  Mark as Paid
                </button>
                <button
                  onClick={() => {
                    onDelete(subscription._id);
                    setShowMenu(false);
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-dark-surface transition-colors"
                >
                  Delete
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-2 text-sm">
          <Calendar className="w-4 h-4 text-dark-muted" />
          <span className="text-dark-muted">Next billing:</span>
          <span className="text-dark-text font-medium">
            {format(nextDate, 'MMM dd, yyyy')}
          </span>
        </div>
        <div
          className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg border text-xs font-medium ${getStatusColor()}`}
        >
          {daysUntilDue < 0
            ? 'Overdue'
            : daysUntilDue === 0
              ? 'Due today'
              : `${daysUntilDue} day${daysUntilDue > 1 ? 's' : ''} remaining`}
        </div>
      </div>

      {subscription.notes && (
        <p className="mt-4 text-sm text-dark-muted line-clamp-2">
          {subscription.notes}
        </p>
      )}
    </motion.div>
  );
};

export default SubscriptionCard;
