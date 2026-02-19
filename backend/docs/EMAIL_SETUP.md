# Email Notifications Setup Guide

This guide will help you configure Gmail SMTP for sending email notifications in Task Manager Pro.

## 📧 Gmail Configuration

### Step 1: Enable 2-Factor Authentication
1. Go to your Google Account settings: https://myaccount.google.com/
2. Navigate to "Security" → "2-Step Verification"
3. Follow the instructions to enable 2FA if not already enabled

### Step 2: Generate App Password
1. In Google Account settings, go to "Security" → "App passwords"
2. Select "Mail" as the app and "Other" as the device
3. Enter "Task Manager Pro" as the device name
4. Copy the 16-character app password (e.g., `abcd efgh ijkl mnop`)

### Step 3: Update Environment Variables
Edit your `backend/.env` file and add/update these variables:

```env
# Email Configuration (Gmail SMTP)
GMAIL_USER=your-email@gmail.com
GMAIL_APP_PASSWORD=abcdefghijklmnop
FRONTEND_URL=http://localhost:5174
```

**Important Notes:**
- Replace `your-email@gmail.com` with your actual Gmail address
- Replace `abcdefghijklmnop` with your actual 16-character app password (no spaces)
- The app password is different from your regular Gmail password
- Keep these credentials secure and never commit them to version control

### Step 4: Restart Backend Server
After updating the environment variables, restart your backend server:

```bash
cd backend
npm start
```

## 🧪 Testing Email Configuration

### Method 1: Using the Frontend UI
1. Navigate to the Email Settings page in your application
2. Check the configuration status
3. Send a test email to verify everything works

### Method 2: Using API Endpoints
You can test the email configuration using these API endpoints:

#### Verify Configuration
```bash
curl -X GET http://localhost:8000/api/notifications/email/verify \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Send Test Email
```bash
curl -X POST http://localhost:8000/api/notifications/email/test \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com"}'
```

## 📨 Email Notification Types

The system will automatically send emails for:

### Task Notifications
- **Task Assignment**: When a task is assigned to a user
- **Task Completion**: When a task is marked as completed
- **Task Updates**: When task details are modified

### Social Notifications
- **Friend Requests**: When someone sends a friend request
- **Friend Acceptance**: When a friend request is accepted

### Gamification Notifications
- **Badge Earned**: When a user earns a new badge
- **Level Up**: When a user reaches a new level
- **Mission Completed**: When a user completes a mission

### System Notifications
- **Welcome Email**: Sent to new users upon registration
- **System Announcements**: Important updates and announcements

## ⚙️ User Preferences

Users can control which email notifications they receive through their notification preferences. The system respects these settings:

- Each notification type can be enabled/disabled for email delivery
- In-app notifications and email notifications are controlled separately
- Users can update preferences in their account settings

## 🔧 Troubleshooting

### Common Issues

#### "Authentication failed" Error
- Verify your Gmail address is correct
- Ensure you're using the App Password, not your regular password
- Check that 2FA is enabled on your Google account
- Make sure the app password doesn't contain spaces

#### "Connection refused" Error
- Check your internet connection
- Verify Gmail SMTP settings (smtp.gmail.com:587)
- Ensure your firewall isn't blocking outbound connections

#### Emails not being sent
- Check the backend console for error messages
- Verify user email preferences allow the notification type
- Ensure the recipient has a valid email address in their profile

### Debug Mode
To enable detailed email logging, add this to your `.env` file:
```env
DEBUG_EMAIL=true
```

## 🔒 Security Best Practices

1. **Never commit credentials**: Keep your `.env` file in `.gitignore`
2. **Use App Passwords**: Never use your main Gmail password
3. **Rotate passwords**: Regularly update your app passwords
4. **Monitor usage**: Check your Gmail account for unusual activity
5. **Limit access**: Only give app passwords to trusted applications

## 📊 Monitoring

The system provides logging for email operations:
- ✅ Successful email sends are logged with message IDs
- ❌ Failed email attempts are logged with error details
- 📈 Email statistics can be tracked through the notification system

## 🚀 Production Deployment

For production environments:

1. Use environment-specific email accounts
2. Consider using a dedicated email service (SendGrid, AWS SES)
3. Implement rate limiting to prevent spam
4. Set up monitoring and alerting for email failures
5. Use proper DNS records (SPF, DKIM) for better deliverability

## 📞 Support

If you encounter issues:
1. Check the troubleshooting section above
2. Review backend logs for error messages
3. Test with the provided API endpoints
4. Verify your Gmail account settings

For additional help, refer to the main application documentation or contact your system administrator.
