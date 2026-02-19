import React, { useState } from 'react';
import { Settings, Mail, Bell, User, Shield, Palette, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import EmailSettings from './EmailSettings';
import NotificationPreferences from './NotificationPreferences';
import AppearanceSettings from './AppearanceSettings';

const SettingsDashboard = () => {
  const [activeTab, setActiveTab] = useState('notifications');
  const navigate = useNavigate();

  const tabs = [
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      description: 'Manage your notification preferences'
    },
    {
      id: 'email',
      label: 'Email Setup',
      icon: Mail,
      description: 'Configure email notification system'
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: User,
      description: 'Update your profile information'
    },
    {
      id: 'privacy',
      label: 'Privacy',
      icon: Shield,
      description: 'Privacy and security settings'
    },
    {
      id: 'appearance',
      label: 'Appearance',
      icon: Palette,
      description: 'Customize your app experience'
    }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'notifications':
        return <NotificationPreferences />;
      case 'email':
        return <EmailSettings />;
      case 'profile':
        return (
          <div className="max-w-4xl mx-auto p-6">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
              <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Profile Settings</h3>
              <p className="text-gray-600">Profile management features coming soon...</p>
            </div>
          </div>
        );
      case 'privacy':
        return (
          <div className="max-w-4xl mx-auto p-6">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
              <Shield className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Privacy Settings</h3>
              <p className="text-gray-600">Privacy and security features coming soon...</p>
            </div>
          </div>
        );
      case 'appearance':
        return <AppearanceSettings />;
      default:
        return <NotificationPreferences />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center gap-4">
            {/* Back Button */}
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-gray-100 rounded-xl transition-colors duration-200 group"
              title="Go back"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600 group-hover:text-gray-900" />
            </button>

            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-xl">
                <Settings className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
                <p className="text-gray-600">Manage your account and notification preferences</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="flex gap-6">
          {/* Sidebar */}
          <div className="w-64 flex-shrink-0">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
              <nav className="space-y-2">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all ${
                        activeTab === tab.id
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <Icon className={`w-5 h-5 ${
                        activeTab === tab.id ? 'text-blue-600' : 'text-gray-500'
                      }`} />
                      <div>
                        <div className="font-medium">{tab.label}</div>
                        <div className="text-xs text-gray-500">{tab.description}</div>
                      </div>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Quick Info */}
            <div className="mt-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border border-blue-200 p-4">
              <h3 className="font-semibold text-blue-900 mb-2">📧 Email Notifications</h3>
              <div className="space-y-2 text-sm text-blue-800">
                <p>• Available for all users</p>
                <p>• Automatic delivery</p>
                <p>• Customizable preferences</p>
                <p>• Professional templates</p>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {renderTabContent()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsDashboard;
