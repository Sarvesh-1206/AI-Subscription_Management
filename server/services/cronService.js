import cron from 'node-cron';
import Subscription from '../models/Subscription.js';
import User from '../models/User.js';

let ioInstance = null;

/**
 * Initialize cron service with Socket.io instance
 * @param {Object} io - Socket.io server instance
 */
export const initializeCronService = (io) => {
  ioInstance = io;

  // Run every day at 8:00 AM
  cron.schedule('0 8 * * *', async () => {
    console.log('Running subscription check...');
    await checkUpcomingBills();
  });

  // Also run on server start for immediate checks
  checkUpcomingBills();
};

/**
 * Check for upcoming bills and send notifications
 */
const checkUpcomingBills = async () => {
  if (!ioInstance) {
    console.error('Socket.io instance not initialized');
    return;
  }

  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Find all active subscriptions with upcoming bills
    const subscriptions = await Subscription.find({
      isActive: true,
      nextBillingDate: { $gte: today },
    }).populate('userId', 'socketId name email');

    for (const subscription of subscriptions) {
      const nextBillingDate = new Date(subscription.nextBillingDate);
      nextBillingDate.setHours(0, 0, 0, 0);

      const daysUntilDue = Math.ceil(
        (nextBillingDate - today) / (1000 * 60 * 60 * 24)
      );

      // Check if reminder should be sent
      if (
        daysUntilDue <= subscription.reminderDays &&
        daysUntilDue >= 0 &&
        !subscription.notified
      ) {
        const user = subscription.userId;

        if (user && user.socketId) {
          ioInstance.to(user.socketId).emit('notification', {
            subscriptionId: subscription._id,
            subscriptionName: subscription.name,
            message: `Your ${subscription.name} subscription is due in ${daysUntilDue} day(s).`,
            price: subscription.price,
            currency: subscription.currency,
            dueDate: subscription.nextBillingDate,
          });
          // Mark as notified
          subscription.notified = true;
          await subscription.save();

          console.log(
            `Notification sent to user ${user.email} for subscription ${subscription.name}`
          );
        }
      }

      // Reset notified flag if the date has passed
      if (daysUntilDue < 0 && subscription.notified) {
        subscription.notified = false;
        await subscription.save();
      }
    }

    console.log(`Checked ${subscriptions.length} subscriptions`);
  } catch (error) {
    console.error('Error in cron service:', error);
  }
};

/**
 * Manually trigger a check (useful for testing)
 */
export const triggerManualCheck = async () => {
  await checkUpcomingBills();
};
