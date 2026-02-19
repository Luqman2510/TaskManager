import React, { useState, useEffect, useContext } from 'react';
import { Bell, Mail, Smartphone, Save, RefreshCw } from 'lucide-react';
import { API_PATHS } from '../../utils/apiPaths';
import { UserContext } from '../../context/userContext';
import toast from 'react-hot-toast';

const NotificationPreferences = () => {
  const { user, setUser } = useContext(UserContext);
  const [preferences, setPreferences] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Default preferences structure
  const defaultPreferences = {
    taskAssigned: { inApp: true, email: true, push: false },
    taskCompleted: { inApp: true, email: false, push: false },
    taskOverdue: { inApp: true, email: true, push: true },
    taskDueSoon: { inApp: true, email: true, push: false },
    friendRequest: { inApp: true, email: false, push: false },
    badgeEarned: { inApp: true, email: true, push: false },
    systemAnnouncement: { inApp: true, email: false, push: false }
  };

  useEffect(() => {
    loadPreferences();
  }, [user]);

  const loadPreferences = async () => {
    try {
      setLoading(true);
      
      if (user?.notificationPreferences) {
        setPreferences({ ...defaultPreferences, ...user.notificationPreferences });
      } else {
        setPreferences(defaultPreferences);
      }
    } catch (error) {
      console.error('Error loading preferences:', error);
      setPreferences(defaultPreferences);
    } finally {
      setLoading(false);
    }
  };

  const updatePreference = (category, type, value) => {
    setPreferences(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [type]: value
      }
    }));
  };

  const savePreferences = async () => {
    try {
      setSaving(true);
      
      const token = localStorage.getItem('token');
      const response = await fetch(API_PATHS.USERS.UPDATE_PROFILE, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          notificationPreferences: preferences
        })
      });

      if (response.ok) {
        const updatedUser = await response.json();
        setUser(prev => ({ ...prev, notificationPreferences: preferences }));
        toast.success('Notification preferences saved successfully!');
      } else {
        throw new Error('Failed to save preferences');
      }
    } catch (error) {
      console.error('Error saving preferences:', error);
      toast.error('Failed to save notification preferences');
    } finally {
      setSaving(false);
    }
  };

  const notificationTypes = [
    {
      key: 'taskAssigned',
      title: 'Task Assigned',
      description: 'When a task is assigned to you',
      icon: '📋'
    },
    {
      key: 'taskCompleted',
      title: 'Task Completed',
      description: 'When someone completes a task you created',
      icon: '✅'
    },
    {
      key: 'taskOverdue',
      title: 'Task Overdue',
      description: 'When your tasks become overdue',
      icon: '⚠️'
    },
    {
      key: 'taskDueSoon',
      title: 'Task Due Soon',
      description: 'When your tasks are due within 24 hours',
      icon: '⏰'
    },
    {
      key: 'friendRequest',
      title: 'Friend Request',
      description: 'When someone sends you a friend request',
      icon: '👥'
    },
    {
      key: 'badgeEarned',
      title: 'Badge Earned',
      description: 'When you earn a new achievement badge',
      icon: '🏆'
    },
    {
      key: 'systemAnnouncement',
      title: 'System Announcements',
      description: 'Important updates and announcements',
      icon: '📢'
    }
  ];

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-center py-12">
            <RefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
            <span className="ml-3 text-gray-600">Loading notification preferences...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-blue-100 rounded-xl">
            <Bell className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Notification Preferences</h1>
            <p className="text-gray-600">Control how and when you receive notifications</p>
          </div>
        </div>
      </div>

      {/* Notification Types */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="space-y-6">
          {notificationTypes.map((type) => (
            <div key={type.key} className="border-b border-gray-100 last:border-b-0 pb-6 last:pb-0">
              <div className="flex items-start gap-4">
                <div className="text-2xl">{type.icon}</div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">{type.title}</h3>
                  <p className="text-gray-600 text-sm mb-4">{type.description}</p>
                  
                  <div className="flex gap-6">
                    {/* In-App Notifications */}
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={preferences?.[type.key]?.inApp || false}
                        onChange={(e) => updatePreference(type.key, 'inApp', e.target.checked)}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <Bell className="w-4 h-4 text-gray-500" />
                      <span className="text-sm text-gray-700">In-App</span>
                    </label>

                    {/* Email Notifications */}
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={preferences?.[type.key]?.email || false}
                        onChange={(e) => updatePreference(type.key, 'email', e.target.checked)}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <Mail className="w-4 h-4 text-gray-500" />
                      <span className="text-sm text-gray-700">Email</span>
                    </label>

                    {/* Push Notifications */}
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={preferences?.[type.key]?.push || false}
                        onChange={(e) => updatePreference(type.key, 'push', e.target.checked)}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <Smartphone className="w-4 h-4 text-gray-500" />
                      <span className="text-sm text-gray-700">Push</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Save Button */}
        <div className="mt-8 pt-6 border-t border-gray-100">
          <div className="flex justify-between items-center">
            <p className="text-sm text-gray-600">
              Changes are saved to your account and apply immediately
            </p>
            <button
              onClick={savePreferences}
              disabled={saving}
              className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            >
              {saving ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Save Preferences
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Information */}
      <div className="bg-blue-50 rounded-2xl border border-blue-200 p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-3">📧 Email Notifications</h3>
        <div className="space-y-2 text-sm text-blue-800">
          <p>• Email notifications are sent automatically based on your preferences above</p>
          <p>• Make sure your email address is up to date in your profile</p>
          <p>• Check your spam folder if you don't receive expected emails</p>
          <p>• Email notifications work for all users once the system is configured</p>
        </div>
      </div>
    </div>
  );
};

export default NotificationPreferences;
