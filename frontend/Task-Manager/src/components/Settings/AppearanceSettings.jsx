import React, { useState, useEffect } from 'react';
import { Palette, Sun, Moon, Monitor, Check, RefreshCw } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import toast from 'react-hot-toast';

const AppearanceSettings = () => {
  const { theme, accentColor, updateTheme, updateAccentColor } = useTheme();
  const [loading, setLoading] = useState(false);

  // Theme options
  const themeOptions = [
    {
      id: 'light',
      name: 'Light Mode',
      icon: Sun,
      description: 'Clean and bright interface',
      preview: 'bg-white border-gray-200'
    },
    {
      id: 'dark',
      name: 'Dark Mode',
      icon: Moon,
      description: 'Easy on the eyes in low light',
      preview: 'bg-gray-900 border-gray-700'
    },
    {
      id: 'system',
      name: 'System',
      icon: Monitor,
      description: 'Matches your device settings',
      preview: 'bg-gradient-to-br from-white to-gray-900 border-gray-400'
    }
  ];

  // Accent color options
  const colorOptions = [
    { id: 'blue', name: 'Blue', color: 'bg-blue-500', hover: 'hover:bg-blue-600' },
    { id: 'purple', name: 'Purple', color: 'bg-purple-500', hover: 'hover:bg-purple-600' },
    { id: 'green', name: 'Green', color: 'bg-green-500', hover: 'hover:bg-green-600' },
    { id: 'red', name: 'Red', color: 'bg-red-500', hover: 'hover:bg-red-600' },
    { id: 'orange', name: 'Orange', color: 'bg-orange-500', hover: 'hover:bg-orange-600' },
    { id: 'pink', name: 'Pink', color: 'bg-pink-500', hover: 'hover:bg-pink-600' },
    { id: 'indigo', name: 'Indigo', color: 'bg-indigo-500', hover: 'hover:bg-indigo-600' },
    { id: 'teal', name: 'Teal', color: 'bg-teal-500', hover: 'hover:bg-teal-600' }
  ];

  // Handle theme change
  const handleThemeChange = (newTheme) => {
    updateTheme(newTheme);
    toast.success(`Switched to ${newTheme} mode`);
  };

  // Handle accent color change
  const handleColorChange = (newColor) => {
    updateAccentColor(newColor);
    toast.success(`Accent color changed to ${newColor}`);
  };

  // Reset to defaults
  const resetToDefaults = () => {
    setLoading(true);
    setTimeout(() => {
      updateTheme('light');
      updateAccentColor('blue');
      setLoading(false);
      toast.success('Reset to default appearance');
    }, 500);
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="bg-white/80 dark:bg-gray-800/60 backdrop-blur-xl rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700/50 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-xl">
            <Palette className="w-6 h-6 text-purple-600 dark:text-purple-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Appearance Settings</h1>
            <p className="text-gray-600 dark:text-gray-400">Customize your app's look and feel</p>
          </div>
        </div>
      </div>

      {/* Theme Selection */}
      <div className="bg-white/80 dark:bg-gray-800/60 backdrop-blur-xl rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700/50 p-6">
        <div className="flex items-center gap-3 mb-6">
          <Sun className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Theme Mode</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {themeOptions.map((option) => {
            const Icon = option.icon;
            const isSelected = theme === option.id;
            
            return (
              <button
                key={option.id}
                onClick={() => handleThemeChange(option.id)}
                className={`relative p-4 rounded-xl border-2 transition-all duration-200 text-left ${
                  isSelected
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 dark:border-blue-400'
                    : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 bg-white/50 dark:bg-gray-700/30'
                }`}
              >
                {isSelected && (
                  <div className="absolute top-3 right-3">
                    <Check className="w-5 h-5 text-blue-600" />
                  </div>
                )}
                
                <div className={`w-full h-16 rounded-lg mb-3 ${option.preview} border`}></div>
                
                <div className="flex items-center gap-2 mb-2">
                  <Icon className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                  <span className="font-medium text-gray-900 dark:text-white">{option.name}</span>
                </div>
                
                <p className="text-sm text-gray-600 dark:text-gray-400">{option.description}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Accent Color Selection */}
      <div className="bg-white/80 dark:bg-gray-800/60 backdrop-blur-xl rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700/50 p-6">
        <div className="flex items-center gap-3 mb-6">
          <Palette className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Accent Color</h2>
        </div>

        <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
          {colorOptions.map((color) => {
            const isSelected = accentColor === color.id;
            
            return (
              <button
                key={color.id}
                onClick={() => handleColorChange(color.id)}
                className={`relative group p-3 rounded-xl border-2 transition-all duration-200 bg-white/50 dark:bg-gray-700/30 ${
                  isSelected
                    ? 'border-gray-400 dark:border-gray-400 bg-gray-50 dark:bg-gray-600/50'
                    : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                }`}
                title={color.name}
              >
                <div className={`w-8 h-8 rounded-lg ${color.color} mx-auto transition-transform group-hover:scale-110`}></div>
                
                {isSelected && (
                  <div className="absolute -top-1 -right-1">
                    <div className="w-5 h-5 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center border border-gray-300 dark:border-gray-600">
                      <Check className="w-3 h-3 text-green-600" />
                    </div>
                  </div>
                )}
                
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-2 text-center">{color.name}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Preview Section */}
      <div className="bg-white/80 dark:bg-gray-800/60 backdrop-blur-xl rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700/50 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Preview</h3>
        
        <div className="space-y-4">
          {/* Sample UI Elements */}
          <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl border border-gray-200/50 dark:border-gray-600/50">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-medium text-gray-900 dark:text-white">Sample Task Card</h4>
              <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs rounded-full">
                In Progress
              </span>
            </div>
            <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">
              This is how your task cards will look with the selected theme and accent color.
            </p>
            <button 
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition-colors"
              style={{
                backgroundColor: `rgb(var(--color-primary))`,
              }}
            >
              Primary Button
            </button>
          </div>
        </div>
      </div>

      {/* Reset Button */}
      <div className="bg-white/80 dark:bg-gray-800/60 backdrop-blur-xl rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700/50 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Reset Appearance</h3>
            <p className="text-gray-600 dark:text-gray-400">Restore default theme and colors</p>
          </div>
          
          <button
            onClick={resetToDefaults}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-gray-600 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Resetting...' : 'Reset to Default'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AppearanceSettings;
