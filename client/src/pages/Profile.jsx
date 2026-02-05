import React from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Calendar, Shield, LogOut } from 'lucide-react';

const Profile = () => {
  const { user, logout } = useAuth();

  // Helper to format date (e.g., "January 18, 2026")
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  // Helper to get initials (e.g., "Abinav S" -> "AS")
  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (!user) {
    return <div className="p-6 text-white">Loading profile...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-6 md:p-12">
      <div className="max-w-4xl mx-auto">
        
        {/* Page Header */}
        <h1 className="text-3xl font-bold mb-8 text-emerald-400">My Profile</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Left Column: Identity Card */}
          <div className="bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-700 flex flex-col items-center text-center">
            <div className="w-32 h-32 rounded-full bg-emerald-500 flex items-center justify-center text-4xl font-bold text-gray-900 mb-4 shadow-inner">
              {getInitials(user.name)}
            </div>
            <h2 className="text-2xl font-semibold">{user.name}</h2>
            <p className="text-gray-400 mb-6">{user.email}</p>
            
            <button
              onClick={logout}
              className="mt-auto w-full py-2 px-4 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg border border-red-500/50 transition-colors flex items-center justify-center gap-2"
            >
              <LogOut size={18} />
              Sign Out
            </button>
          </div>

          {/* Right Column: Details & Settings */}
          <div className="md:col-span-2 space-y-6">
            
            {/* Account Details Section */}
            <div className="bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-700">
              <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
                <User className="text-emerald-400" size={20} />
                Account Details
              </h3>
              
              <div className="space-y-4">
                {/* Full Name Field */}
                <div className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <User size={18} className="text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-400">Full Name</p>
                      <p className="font-medium">{user.name}</p>
                    </div>
                  </div>
                </div>

                {/* Email Field */}
                <div className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Mail size={18} className="text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-400">Email Address</p>
                      <p className="font-medium">{user.email}</p>
                    </div>
                  </div>
                  <span className="px-2 py-1 bg-emerald-500/20 text-emerald-400 text-xs rounded-full border border-emerald-500/30">
                    Verified
                  </span>
                </div>

                {/* Joined Date Field */}
                <div className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Calendar size={18} className="text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-400">Member Since</p>
                      <p className="font-medium">{formatDate(user.createdAt)}</p>
                    </div>
                  </div>
                </div>

                {/* Account ID (Technical) */}
                <div className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Shield size={18} className="text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-400">Account ID</p>
                      <p className="font-mono text-xs text-gray-500 uppercase">
                        {user._id || user.id}
                      </p>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;