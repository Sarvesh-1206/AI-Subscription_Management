import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, TrendingUp, Calendar, DollarSign } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import axios from 'axios';
import { toast } from 'sonner';
import NotificationBell from '../components/NotificationBell';
import SubscriptionCard from '../components/SubscriptionCard';
import SubscriptionForm from '../components/SubscriptionForm';
import ProfileIcon from '../components/ProfileIcon';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const Dashboard = () => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSubscription, setEditingSubscription] = useState(null);

  // --- Real-time Socket Listener ---
  useEffect(() => {
    if (!socket) return;

    socket.on('subscription-refresh', () => {
      fetchSubscriptions();
    });

    return () => {
      socket.off('subscription-refresh');
    };
  }, [socket]);

  // --- Standard Logic ---
  useEffect(() => {
    fetchSubscriptions();
    
    const handleRefresh = () => {
      fetchSubscriptions();
    };
    window.addEventListener('subscription-refresh', handleRefresh);
    
    return () => {
      window.removeEventListener('subscription-refresh', handleRefresh);
    };
  }, []);

  const fetchSubscriptions = async () => {
    try {
      const response = await axios.get('/api/subscriptions');
      setSubscriptions(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch subscriptions');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSubscription = () => {
    setEditingSubscription(null);
    setIsFormOpen(true);
  };

  const handleEditSubscription = (subscription) => {
    setEditingSubscription(subscription);
    setIsFormOpen(true);
  };

  const handleDeleteSubscription = async (id) => {
    if (!window.confirm('Are you sure you want to delete this subscription?')) return;
    try {
      await axios.delete(`/api/subscriptions/${id}`);
      toast.success('Subscription deleted successfully');
      fetchSubscriptions();
    } catch (error) {
      toast.error('Failed to delete subscription');
    }
  };

  const handleMarkAsPaid = async (id) => {
    try {
      await axios.post(`/api/subscriptions/${id}/mark-paid`);
      toast.success('Subscription marked as paid');
      fetchSubscriptions();
    } catch (error) {
      toast.error('Failed to update subscription');
    }
  };

  const handleFormSuccess = () => {
    fetchSubscriptions();
    setIsFormOpen(false);
  };

  // Statistics Calculation
  const stats = {
    total: subscriptions.length,
    active: subscriptions.filter((s) => s.isActive).length,
    monthlyTotal: subscriptions
      .filter((s) => s.billingCycle === 'monthly' && s.isActive)
      .reduce((sum, s) => sum + s.price, 0),
    upcoming: subscriptions.filter((s) => {
      const daysUntil = Math.ceil((new Date(s.nextBillingDate) - new Date()) / (1000 * 60 * 60 * 24));
      return daysUntil <= 7 && daysUntil >= 0;
    }).length,
  };

  // Chart Data Preparation
  const chartData = Object.entries(
    subscriptions.reduce((acc, sub) => {
      if (!sub.isActive) return acc;
      acc[sub.category] = (acc[sub.category] || 0) + sub.price;
      return acc;
    }, {})
  ).map(([category, total]) => ({ category, total: parseFloat(total.toFixed(2)) }));

  const upcomingData = subscriptions
    .filter((s) => s.isActive)
    .map((s) => ({
      name: s.name,
      daysUntil: Math.max(0, Math.ceil((new Date(s.nextBillingDate) - new Date()) / (1000 * 60 * 60 * 24))),
    }))
    .sort((a, b) => a.daysUntil - b.daysUntil)
    .slice(0, 10);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center">
        <div className="text-white animate-pulse">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f172a]">
      {/* Header */}
      <header className="bg-[#1e293b] border-b border-gray-700 sticky top-0 z-30">
        <div className="max-w-9xl mx-auto px-2 sm:px-6 lg:px-5">
          <div className="flex items-center justify-between h-14">
            <div>
              <h1 className="text-xl font-bold text-white">Subscription Manager</h1>
              <p className="text-xs text-gray-400">Welcome, {user?.name}</p>
            </div>
            <div className="flex items-center gap-4">
              <NotificationBell />
              <div className="h-8 w-px bg-gray-700 mx-1"></div>
              <ProfileIcon />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard title="Total" value={stats.total} icon={<TrendingUp className="text-blue-400" />} />
          <StatCard title="Monthly Cost" value={`$${stats.monthlyTotal.toFixed(2)}`} icon={<DollarSign className="text-green-400" />} />
          <StatCard title="Upcoming (7d)" value={stats.upcoming} icon={<Calendar className="text-orange-400" />} />
          <StatCard title="Active" value={stats.active} icon={<TrendingUp className="text-emerald-400" />} />
        </div>

        {/* Charts Section */}
        {chartData.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className="bg-[#1e293b] p-6 rounded-xl border border-gray-700">
              <h3 className="text-white mb-4">Spending by Category</h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={chartData}><XAxis dataKey="category" stroke="#94a3b8"/><YAxis stroke="#94a3b8"/><Tooltip/><Bar dataKey="total" fill="#3b82f6" radius={[4, 4, 0, 0]}/></BarChart>
              </ResponsiveContainer>
            </div>
            <div className="bg-[#1e293b] p-6 rounded-xl border border-gray-700">
              <h3 className="text-white mb-4">Days Until Due</h3>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={upcomingData}><XAxis dataKey="name" stroke="#94a3b8"/><YAxis stroke="#94a3b8"/><Tooltip/><Line type="monotone" dataKey="daysUntil" stroke="#3b82f6" strokeWidth={2}/></LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Subscriptions Grid */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">Your Subscriptions</h2>
          <button onClick={handleAddSubscription} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
            <Plus size={20} /> Add New
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {subscriptions.map((sub) => (
            <SubscriptionCard key={sub._id} subscription={sub} onEdit={handleEditSubscription} onDelete={handleDeleteSubscription} onMarkPaid={handleMarkAsPaid} />
          ))}
        </div>
      </main>

      <SubscriptionForm isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} onSuccess={handleFormSuccess} subscription={editingSubscription} />
    </div>
  );
};

// Simple StatCard Helper Component
const StatCard = ({ title, value, icon }) => (
  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-[#1e293b] border border-gray-700 rounded-xl p-5 flex items-center justify-between">
    <div>
      <p className="text-gray-400 text-sm">{title}</p>
      <p className="text-2xl font-bold text-white mt-1">{value}</p>
    </div>
    <div className="p-3 bg-gray-800 rounded-lg">{icon}</div>
  </motion.div>
);

export default Dashboard;