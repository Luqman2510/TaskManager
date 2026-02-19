# 📋 Task Manager - Collaborative Project Management Application

A full-stack web application for managing tasks, subtasks, and team collaboration with real-time notifications and advanced features.

## 🌟 Features

### Core Features
- ✅ **Task Management**: Create, update, and manage tasks with detailed descriptions
- ✅ **Subtask System**: Break down tasks into subtasks with evidence submission
- ✅ **Collaborative Workflow**: Assign tasks to team members and track progress
- ✅ **Real-time Notifications**: Email and in-app notifications for task updates
- ✅ **User Authentication**: Secure login and registration with JWT tokens
- ✅ **Profile Management**: User profiles with profile pictures and customization

### Advanced Features
- 🎯 **Collaboration Ranking**: Track and rank user collaboration metrics
- 📊 **Task Analytics**: View task statistics and performance metrics
- 🔔 **Smart Notifications**: Intelligent notification system with preferences
- 📎 **File Attachments**: Upload and manage task attachments
- 👥 **Friend System**: Connect with other users and manage relationships
- 🎨 **Responsive UI**: Modern, mobile-friendly interface

## 🏗️ Project Structure

```
TaskManager/
├── frontend/
│   └── Task-Manager/          # React frontend application
│       ├── src/
│       ├── public/
│       └── package.json
├── backend/
│   ├── controllers/           # API controllers
│   ├── models/               # MongoDB schemas
│   ├── routes/               # API routes
│   ├── services/             # Business logic
│   ├── utils/                # Utility functions
│   ├── middlewares/          # Express middlewares
│   ├── server.js             # Express server
│   └── package.json
├── deploy/                    # Deployment scripts
├── cloudbuild.yaml           # Google Cloud Build config
├── .gitignore
└── README.md
```

## 🛠️ Tech Stack

### Frontend
- **React** - UI library
- **Axios** - HTTP client
- **Firebase** - Authentication and storage
- **CSS3** - Styling

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **JWT** - Authentication
- **Nodemailer** - Email service
- **Google Cloud Run** - Deployment platform

### Infrastructure
- **Google Cloud Platform** - Cloud hosting
- **Firebase** - Authentication and file storage
- **MongoDB Atlas** - Database hosting
- **Gmail SMTP** - Email notifications

## 📦 Installation

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- MongoDB Atlas account
- Firebase project
- Google Cloud Platform account

### Frontend Setup

```bash
cd frontend/Task-Manager
npm install
npm start
```

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration
npm start
```

## 🔐 Environment Variables

### Backend (.env)
```
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GMAIL_USER=your_gmail_address
GMAIL_APP_PASSWORD=your_gmail_app_password
FIREBASE_PROJECT_ID=your_firebase_project_id
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:5000
REACT_APP_FIREBASE_API_KEY=your_firebase_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
REACT_APP_FIREBASE_PROJECT_ID=your_firebase_project_id
REACT_APP_FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket
```

## 🚀 Deployment

### Deploy to Google Cloud Run

```bash
# Backend deployment
cd backend
gcloud run deploy task-manager-backend \
  --source . \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated

# Frontend deployment (Firebase Hosting)
cd frontend/Task-Manager
npm run build
firebase deploy
```

### Deploy to Firebase Hosting

```bash
cd frontend/Task-Manager
npm run build
firebase login
firebase deploy
```

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Task Endpoints
- `GET /api/tasks` - Get all tasks
- `POST /api/tasks` - Create new task
- `GET /api/tasks/:id` - Get task details
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task

### Subtask Endpoints
- `POST /api/tasks/:taskId/subtasks` - Create subtask
- `PUT /api/tasks/:taskId/subtasks/:subtaskId` - Update subtask
- `POST /api/tasks/:taskId/subtasks/:subtaskId/submit` - Submit subtask

### Notification Endpoints
- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications/:id/read` - Mark notification as read
- `DELETE /api/notifications/:id` - Delete notification

## 🧪 Testing

### Run Backend Tests
```bash
cd backend
npm test
```

### Run Frontend Tests
```bash
cd frontend/Task-Manager
npm test
```

## 🐛 Debugging

### Debug Scripts Available
- `backend/debug-subtask-emails.js` - Debug email notifications
- `backend/debug-user-notifications.js` - Debug user notification system
- `backend/test-api.js` - Test API endpoints

## 📝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👨‍💻 Author

**Luqman Wan**
- Email: wanluqman2543@gmail.com
- GitHub: [@wanluqman](https://github.com/wanluqman)

## 🤝 Support

For support, email wanluqman2543@gmail.com or open an issue on GitHub.

## 🔗 Links

- **Live Application**: https://finalyearproject-c4f81.web.app
- **Backend API**: https://task-manager-backend-621391530000.us-central1.run.app
- **GitHub Repository**: [Your GitHub URL]
- **Documentation**: See `/docs` folder

## 📊 Project Status

- ✅ Core features implemented
- ✅ Deployment configured
- ✅ Email notifications working
- ✅ Profile picture upload (Firebase Storage)
- 🔄 Notification system optimization in progress
- 📋 Additional features planned

---

**Last Updated**: February 2026

