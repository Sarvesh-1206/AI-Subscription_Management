import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload, Sparkles } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const SubscriptionForm = ({ isOpen, onClose, onSuccess, subscription = null }) => {
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    currency: 'USD',
    billingCycle: 'monthly',
    category: '',
    nextBillingDate: '',
    reminderDays: 3,
    notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [receiptText, setReceiptText] = useState('');

  useEffect(() => {
    if (subscription) {
      setFormData({
        name: subscription.name || '',
        price: subscription.price || '',
        currency: subscription.currency || 'USD',
        billingCycle: subscription.billingCycle || 'monthly',
        category: subscription.category || '',
        nextBillingDate: subscription.nextBillingDate
          ? new Date(subscription.nextBillingDate).toISOString().split('T')[0]
          : '',
        reminderDays: subscription.reminderDays || 3,
        notes: subscription.notes || '',
      });
    } else {
      setFormData({
        name: '',
        price: '',
        currency: 'USD',
        billingCycle: 'monthly',
        category: '',
        nextBillingDate: '',
        reminderDays: 3,
        notes: '',
      });
    }
  }, [subscription, isOpen]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleParseReceipt = async () => {
    if (!receiptText.trim()) {
      toast.error('Please enter receipt text');
      return;
    }

    setParsing(true);
    try {
      const response = await axios.post('/api/subscriptions/parse-receipt', {
        text: receiptText,
      });

      const parsed = response.data.data;
      
      setFormData((prev) => ({
        ...prev,
        name: parsed.name || prev.name,
        price: parsed.price || prev.price,
        billingCycle: parsed.billingCycle || prev.billingCycle,
        category: parsed.category || prev.category,
      }));

      toast.success('Receipt parsed successfully!');
      setReceiptText('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to parse receipt');
    } finally {
      setParsing(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const url = subscription
        ? `/api/subscriptions/${subscription._id}`
        : '/api/subscriptions';
      const method = subscription ? 'put' : 'post';

      await axios[method](url, formData);

      toast.success(
        subscription
          ? 'Subscription updated successfully'
          : 'Subscription created successfully'
      );
      onSuccess();
      onClose();
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Failed to save subscription'
      );
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative w-full max-w-2xl bg-dark-surface border border-dark-border rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto"
        >
          <div className="sticky top-0 bg-dark-surface border-b border-dark-border p-6 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-dark-text">
              {subscription ? 'Edit Subscription' : 'Add Subscription'}
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-dark-card rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-dark-muted" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            {/* AI Receipt Parser */}
            <div className="bg-dark-card border border-dark-border rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-5 h-5 text-blue-400" />
                <h3 className="font-semibold text-dark-text">
                  AI Receipt Parser
                </h3>
              </div>
              <textarea
                value={receiptText}
                onChange={(e) => setReceiptText(e.target.value)}
                placeholder="Paste receipt text or description here..."
                className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-lg text-dark-text placeholder-dark-muted focus:outline-none focus:ring-2 focus:ring-blue-500 mb-3 resize-none"
                rows={3}
              />
              <button
                onClick={handleParseReceipt}
                disabled={parsing || !receiptText.trim()}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {parsing ? 'Parsing...' : 'Parse Receipt'}
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-dark-text mb-2">
                    Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-dark-card border border-dark-border rounded-lg text-dark-text placeholder-dark-muted focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Netflix, Spotify, etc."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-dark-text mb-2">
                    Category *
                  </label>
                  <input
                    type="text"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-dark-card border border-dark-border rounded-lg text-dark-text placeholder-dark-muted focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Streaming, Software, Fitness..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-dark-text mb-2">
                    Price *
                  </label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    required
                    min="0"
                    step="0.01"
                    className="w-full px-4 py-3 bg-dark-card border border-dark-border rounded-lg text-dark-text placeholder-dark-muted focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="9.99"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-dark-text mb-2">
                    Currency
                  </label>
                  <select
                    name="currency"
                    value={formData.currency}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-dark-card border border-dark-border rounded-lg text-dark-text focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="GBP">GBP</option>
                    <option value="INR">INR</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-dark-text mb-2">
                    Billing Cycle *
                  </label>
                  <select
                    name="billingCycle"
                    value={formData.billingCycle}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-dark-card border border-dark-border rounded-lg text-dark-text focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="quarterly">Quarterly</option>
                    <option value="TwoMonth">TwoMonth</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-dark-text mb-2">
                    Next Billing Date *
                  </label>
                  <input
                    type="date"
                    name="nextBillingDate"
                    value={formData.nextBillingDate}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-dark-card border border-dark-border rounded-lg text-dark-text focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-dark-text mb-2">
                    Reminder Days
                  </label>
                  <input
                    type="number"
                    name="reminderDays"
                    value={formData.reminderDays}
                    onChange={handleChange}
                    min="0"
                    max="30"
                    className="w-full px-4 py-3 bg-dark-card border border-dark-border rounded-lg text-dark-text focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-dark-text mb-2">
                  Notes
                </label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  rows={3}
                  className="w-full px-4 py-3 bg-dark-card border border-dark-border rounded-lg text-dark-text placeholder-dark-muted focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  placeholder="Additional notes..."
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 px-4 py-3 bg-dark-card border border-dark-border text-dark-text font-medium rounded-lg hover:bg-dark-bg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading
                    ? subscription
                      ? 'Updating...'
                      : 'Creating...'
                    : subscription
                      ? 'Update'
                      : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default SubscriptionForm;
