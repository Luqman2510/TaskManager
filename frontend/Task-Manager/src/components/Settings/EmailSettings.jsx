import React, { useState, useEffect } from 'react';
import { Mail, CheckCircle, XCircle, Send, Settings, AlertCircle } from 'lucide-react';
import { API_PATHS, BASE_URL } from '../../utils/apiPaths';

const EmailSettings = () => {
  const [emailConfig, setEmailConfig] = useState({
    configured: false,
    loading: true,
    error: null
  });
  const [testEmail, setTestEmail] = useState({
    email: '',
    sending: false,
    result: null
  });

  // Check email configuration on component mount
  useEffect(() => {
    checkEmailConfiguration();
  }, []);

  const checkEmailConfiguration = async () => {
    try {
      setEmailConfig(prev => ({ ...prev, loading: true, error: null }));
      
      const token = localStorage.getItem('token');
      const response = await fetch(BASE_URL + API_PATHS.NOTIFICATIONS.EMAIL_VERIFY, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      
      setEmailConfig({
        configured: data.configured,
        loading: false,
        error: response.ok ? null : data.message
      });
    } catch (error) {
      setEmailConfig({
        configured: false,
        loading: false,
        error: 'Failed to check email configuration'
      });
    }
  };

  const sendTestEmail = async () => {
    try {
      setTestEmail(prev => ({ ...prev, sending: true, result: null }));
      
      const token = localStorage.getItem('token');
      const response = await fetch(BASE_URL + API_PATHS.NOTIFICATIONS.EMAIL_TEST, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email: testEmail.email })
      });

      const data = await response.json();
      
      setTestEmail(prev => ({
        ...prev,
        sending: false,
        result: {
          success: response.ok,
          message: data.message,
          sentTo: data.sentTo
        }
      }));
    } catch (error) {
      setTestEmail(prev => ({
        ...prev,
        sending: false,
        result: {
          success: false,
          message: 'Failed to send test email'
        }
      }));
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-blue-100 rounded-xl">
            <Mail className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Email Notifications</h1>
            <p className="text-gray-600">Configure and test email notification settings</p>
          </div>
        </div>
      </div>

      {/* Configuration Status */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center gap-3 mb-4">
          <Settings className="w-5 h-5 text-gray-600" />
          <h2 className="text-lg font-semibold text-gray-900">Configuration Status</h2>
        </div>

        {emailConfig.loading ? (
          <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
            <span className="text-gray-600">Checking email configuration...</span>
          </div>
        ) : emailConfig.error ? (
          <div className="flex items-center gap-3 p-4 bg-red-50 rounded-xl border border-red-200">
            <XCircle className="w-5 h-5 text-red-500" />
            <div>
              <p className="text-red-700 font-medium">Configuration Error</p>
              <p className="text-red-600 text-sm">{emailConfig.error}</p>
            </div>
          </div>
        ) : emailConfig.configured ? (
          <div className="flex items-center gap-3 p-4 bg-green-50 rounded-xl border border-green-200">
            <CheckCircle className="w-5 h-5 text-green-500" />
            <div>
              <p className="text-green-700 font-medium">Email Configured Successfully</p>
              <p className="text-green-600 text-sm">Email notifications are ready to use</p>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3 p-4 bg-yellow-50 rounded-xl border border-yellow-200">
            <AlertCircle className="w-5 h-5 text-yellow-500" />
            <div>
              <p className="text-yellow-700 font-medium">Email Not Configured</p>
              <p className="text-yellow-600 text-sm">Please configure Gmail settings in the backend</p>
            </div>
          </div>
        )}

        <button
          onClick={checkEmailConfiguration}
          disabled={emailConfig.loading}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {emailConfig.loading ? 'Checking...' : 'Refresh Status'}
        </button>
      </div>

      {/* Test Email */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center gap-3 mb-4">
          <Send className="w-5 h-5 text-gray-600" />
          <h2 className="text-lg font-semibold text-gray-900">Test Email</h2>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Test Email Address (optional)
            </label>
            <input
              type="email"
              value={testEmail.email}
              onChange={(e) => setTestEmail(prev => ({ ...prev, email: e.target.value }))}
              placeholder="Leave empty to use your account email"
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
            <p className="text-sm text-gray-500 mt-1">
              If left empty, the test email will be sent to your registered email address
            </p>
          </div>

          <button
            onClick={sendTestEmail}
            disabled={testEmail.sending || !emailConfig.configured}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
          >
            {testEmail.sending ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Sending Test Email...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Send Test Email
              </>
            )}
          </button>

          {testEmail.result && (
            <div className={`p-4 rounded-xl border ${
              testEmail.result.success 
                ? 'bg-green-50 border-green-200' 
                : 'bg-red-50 border-red-200'
            }`}>
              <div className="flex items-center gap-3">
                {testEmail.result.success ? (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-500" />
                )}
                <div>
                  <p className={`font-medium ${
                    testEmail.result.success ? 'text-green-700' : 'text-red-700'
                  }`}>
                    {testEmail.result.success ? 'Test Email Sent!' : 'Failed to Send'}
                  </p>
                  <p className={`text-sm ${
                    testEmail.result.success ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {testEmail.result.message}
                  </p>
                  {testEmail.result.sentTo && (
                    <p className="text-sm text-green-600">
                      Sent to: {testEmail.result.sentTo}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Setup Instructions */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Setup Instructions</h2>
        
        <div className="space-y-4 text-sm text-gray-600">
          <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
            <h3 className="font-medium text-blue-900 mb-2">📧 Gmail Configuration</h3>
            <ol className="list-decimal list-inside space-y-2 text-blue-800">
              <li>Enable 2-Factor Authentication on your Gmail account</li>
              <li>Generate an App Password for Task Manager Pro</li>
              <li>Update the backend .env file with your Gmail credentials</li>
              <li>Restart the backend server</li>
              <li>Test the configuration using the button above</li>
            </ol>
          </div>

          <div className="p-4 bg-gray-50 rounded-xl">
            <h3 className="font-medium text-gray-900 mb-2">🔧 Environment Variables</h3>
            <pre className="text-xs bg-gray-800 text-green-400 p-3 rounded-lg overflow-x-auto">
{`GMAIL_USER=your-email@gmail.com
GMAIL_APP_PASSWORD=your-16-character-app-password
FRONTEND_URL=http://localhost:5174`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailSettings;
