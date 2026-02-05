import Subscription from '../models/Subscription.js';
import { parseReceipt } from '../services/aiService.js';

/**
 * @desc    Get all subscriptions for a user
 * @route   GET /api/subscriptions
 * @access  Private
 */
export const getSubscriptions = async (req, res) => {
  try {
    const subscriptions = await Subscription.find({
      userId: req.user.id,
    }).sort({ nextBillingDate: 1 });

    res.status(200).json({
      success: true,
      count: subscriptions.length,
      data: subscriptions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

/**
 * @desc    Get single subscription
 * @route   GET /api/subscriptions/:id
 * @access  Private
 */
export const getSubscription = async (req, res) => {
  try {
    const subscription = await Subscription.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'Subscription not found',
      });
    }

    res.status(200).json({
      success: true,
      data: subscription,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

/**
 * @desc    Create new subscription
 * @route   POST /api/subscriptions
 * @access  Private
 */
export const createSubscription = async (req, res) => {
  try {
    const {
      name,
      price,
      currency,
      billingCycle,
      category,
      nextBillingDate,
      reminderDays,
      notes,
    } = req.body;

    // Validation
    if (!name || !price || !billingCycle || !category || !nextBillingDate) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields',
      });
    }

    const subscription = await Subscription.create({
      userId: req.user.id,
      name,
      price,
      currency: currency || 'USD',
      billingCycle,
      category,
      nextBillingDate: new Date(nextBillingDate),
      reminderDays: reminderDays || 3,
      notes: notes || '',
    });

    res.status(201).json({
      success: true,
      data: subscription,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

/**
 * @desc    Parse receipt using AI
 * @route   POST /api/subscriptions/parse-receipt
 * @access  Private
 */
export const parseReceiptController = async (req, res) => {
  try {
    const { text, image } = req.body;

    if (!text && !image) {
      return res.status(400).json({
        success: false,
        message: 'Please provide either text or image',
      });
    }

    const isImage = !!image;
    const input = image || text;

    const parsedData = await parseReceipt(input, isImage);

    res.status(200).json({
      success: true,
      data: parsedData,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to parse receipt',
    });
  }
};

/**
 * @desc    Update subscription
 * @route   PUT /api/subscriptions/:id
 * @access  Private
 */
export const updateSubscription = async (req, res) => {
  try {
    let subscription = await Subscription.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'Subscription not found',
      });
    }

    // Update fields
    const {
      name,
      price,
      currency,
      billingCycle,
      category,
      nextBillingDate,
      lastBillingDate,
      isActive,
      reminderDays,
      notes,
    } = req.body;

    if (name) subscription.name = name;
    if (price !== undefined) subscription.price = price;
    if (currency) subscription.currency = currency;
    if (billingCycle) subscription.billingCycle = billingCycle;
    if (category) subscription.category = category;
    if (nextBillingDate) subscription.nextBillingDate = new Date(nextBillingDate);
    if (lastBillingDate) subscription.lastBillingDate = new Date(lastBillingDate);
    if (isActive !== undefined) subscription.isActive = isActive;
    if (reminderDays !== undefined) subscription.reminderDays = reminderDays;
    if (notes !== undefined) subscription.notes = notes;

    // Reset notified flag when updating
    subscription.notified = false;

    await subscription.save();

    res.status(200).json({
      success: true,
      data: subscription,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

/**
 * @desc    Delete subscription
 * @route   DELETE /api/subscriptions/:id
 * @access  Private
 */
export const deleteSubscription = async (req, res) => {
  try {
    const subscription = await Subscription.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'Subscription not found',
      });
    }

    await subscription.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Subscription deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

/**
 * @desc    Mark subscription as paid
 * @route   POST /api/subscriptions/:id/mark-paid
 * @access  Private
 */
export const markAsPaid = async (req, res) => {
  try {
    const subscription = await Subscription.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'Subscription not found',
      });
    }

    subscription.lastBillingDate = subscription.nextBillingDate;
    subscription.nextBillingDate = subscription.calculateNextBillingDate();
    subscription.notified = false;

    await subscription.save();

    res.status(200).json({
      success: true,
      data: subscription,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};
