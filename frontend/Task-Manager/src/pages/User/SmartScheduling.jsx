import React, { useState, useEffect, useContext } from "react";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import {
  LuCalendar,
  LuChevronLeft,
  LuChevronRight,
  LuPlus,
  LuClock,
  LuTarget,
  LuBrain,
  LuZap,
  LuCheck,
  LuCircle
} from "react-icons/lu";
import moment from "moment";
import { UserContext } from "../../context/userContext";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";

const SmartScheduling = () => {
  const { user } = useContext(UserContext);
  const navigate = useNavigate();
  const [currentDate, setCurrentDate] = useState(moment());
  const [selectedDate, setSelectedDate] = useState(moment());
  const [viewMode, setViewMode] = useState('month'); // month, week, day
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    overdueTasks: 0,
    todayTasks: 0,
    focusTime: 0
  });

  // AI Schedule states
  const [aiSchedules, setAiSchedules] = useState({});
  const [loadingAiSchedule, setLoadingAiSchedule] = useState(false);
  const [selectedTaskForSchedule, setSelectedTaskForSchedule] = useState(null);
  const [showAiScheduleModal, setShowAiScheduleModal] = useState(false);

  // Fetch user's tasks
  const fetchTasks = async () => {
    try {
      setLoading(true);
      console.log("SmartScheduling: Fetching tasks for user:", user?._id);
      const response = await axiosInstance.get(API_PATHS.TASKS.GET_ALL_TASKS);

      console.log("SmartScheduling: API response:", response.data);

      if (response.data && response.data.tasks) {
        const userTasks = response.data.tasks;
        console.log("SmartScheduling: Found tasks:", userTasks.length);
        setTasks(userTasks);
        calculateStats(userTasks);
      } else {
        console.log("SmartScheduling: No tasks found in response");
        setTasks([]);
        calculateStats([]);
      }
    } catch (error) {
      console.error("SmartScheduling: Error fetching tasks:", error);
      setTasks([]);
      calculateStats([]);
    } finally {
      setLoading(false);
    }
  };

  // Calculate task statistics
  const calculateStats = (taskList) => {
    const today = moment().startOf('day');
    const completed = taskList.filter(task => task.status === 'Completed').length;
    const pending = taskList.filter(task => task.status === 'Pending').length;
    const overdue = taskList.filter(task =>
      task.dueDate && moment(task.dueDate).isBefore(today) && task.status !== 'Completed'
    ).length;
    const todayTasks = taskList.filter(task =>
      task.dueDate && moment(task.dueDate).isSame(today, 'day')
    ).length;

    // Estimate focus time based on task count and priority
    const focusTime = taskList.reduce((total, task) => {
      if (task.status !== 'Completed') {
        switch (task.priority) {
          case 'High': return total + 2;
          case 'Medium': return total + 1.5;
          case 'Low': return total + 1;
          default: return total + 1;
        }
      }
      return total;
    }, 0);

    setStats({
      totalTasks: taskList.length,
      completedTasks: completed,
      pendingTasks: pending,
      overdueTasks: overdue,
      todayTasks: todayTasks,
      focusTime: Math.round(focusTime)
    });
  };

  // Generate sample tasks for demonstration
  const generateSampleTasks = () => {
    const today = moment();
    const sampleTasks = [
      {
        _id: 'sample-1',
        title: 'Team Meeting',
        description: 'Weekly team sync meeting',
        dueDate: today.clone().add(1, 'day').toISOString(),
        priority: 'High',
        status: 'Pending',
        createdBy: { name: 'You' }
      },
      {
        _id: 'sample-2',
        title: 'Project Review',
        description: 'Review project deliverables',
        dueDate: today.clone().add(2, 'days').toISOString(),
        priority: 'Medium',
        status: 'Pending',
        createdBy: { name: 'You' }
      },
      {
        _id: 'sample-3',
        title: 'Client Presentation',
        description: 'Present quarterly results to client',
        dueDate: today.clone().add(3, 'days').toISOString(),
        priority: 'High',
        status: 'Pending',
        createdBy: { name: 'You' }
      },
      {
        _id: 'sample-4',
        title: 'Code Review',
        description: 'Review pull requests',
        dueDate: today.clone().toISOString(),
        priority: 'Medium',
        status: 'Completed',
        createdBy: { name: 'You' }
      },
      {
        _id: 'sample-5',
        title: 'Documentation Update',
        description: 'Update API documentation',
        dueDate: today.clone().subtract(1, 'day').toISOString(),
        priority: 'Low',
        status: 'Pending',
        createdBy: { name: 'You' }
      },
      {
        _id: 'sample-6',
        title: 'Training Session',
        description: 'Attend React training',
        dueDate: today.clone().add(4, 'days').toISOString(),
        priority: 'Medium',
        status: 'Pending',
        createdBy: { name: 'You' }
      }
    ];
    return sampleTasks;
  };

  // Get tasks for a specific date (includes sample tasks if no real tasks exist)
  const getTasksForDate = (date) => {
    let allTasks = tasks;

    // If no real tasks exist, use sample tasks for demonstration
    if (tasks.length === 0) {
      allTasks = generateSampleTasks();
    }

    return allTasks.filter(task => {
      if (!task.dueDate) return false;
      return moment(task.dueDate).isSame(date, 'day');
    });
  };

  // Generate AI schedule for a specific task
  const generateAIScheduleForTask = async (task) => {
    setLoadingAiSchedule(true);
    setSelectedTaskForSchedule(task);

    try {
      const response = await axiosInstance.post(API_PATHS.AI.GENERATE_SCHEDULE, {
        title: task.title,
        description: task.description,
        priority: task.priority,
        dueDate: task.dueDate,
        todoChecklist: task.todoChecklist || [],
        userTasks: tasks.map(t => ({
          title: t.title,
          dueDate: t.dueDate,
          priority: t.priority,
          status: t.status
        }))
      });

      if (response.data.success) {
        setAiSchedules(prev => ({
          ...prev,
          [task._id]: response.data
        }));
        setShowAiScheduleModal(true);
      } else {
        throw new Error(response.data.message || "Failed to generate schedule");
      }
    } catch (error) {
      console.error('Failed to generate AI schedule:', error);
      alert("Failed to generate AI schedule. Please try again.");
    } finally {
      setLoadingAiSchedule(false);
    }
  };

  // Get AI schedule for a specific date
  const getAiScheduleForDate = (date) => {
    const scheduleItems = [];

    Object.values(aiSchedules).forEach(aiSchedule => {
      if (aiSchedule.schedule) {
        aiSchedule.schedule.forEach(daySchedule => {
          const scheduleDate = moment(daySchedule.date, 'DD/MM/YYYY');
          if (scheduleDate.isSame(date, 'day')) {
            scheduleItems.push({
              ...daySchedule,
              taskTitle: selectedTaskForSchedule?.title || 'AI Generated Task'
            });
          }
        });
      }
    });

    return scheduleItems;
  };



  // Get task priority color
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return 'bg-red-500';
      case 'Medium': return 'bg-yellow-500';
      case 'Low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  // Get task status icon
  const getTaskStatusIcon = (status) => {
    switch (status) {
      case 'Completed': return <LuCheck className="w-3 h-3 text-green-600" />;
      case 'In Progress': return <LuClock className="w-3 h-3 text-yellow-600" />;
      default: return <LuCircle className="w-3 h-3 text-gray-600" />;
    }
  };

  // Use effect to fetch tasks when component mounts
  useEffect(() => {
    if (user?._id) {
      console.log("SmartScheduling: User loaded, fetching tasks...");
      fetchTasks();
    } else {
      console.log("SmartScheduling: No user found, waiting for authentication...");
    }
  }, [user]);

  // Generate calendar days for current month
  const generateCalendarDays = () => {
    const startOfMonth = currentDate.clone().startOf('month');
    const endOfMonth = currentDate.clone().endOf('month');
    const startOfCalendar = startOfMonth.clone().startOf('week');
    const endOfCalendar = endOfMonth.clone().endOf('week');

    const days = [];
    let day = startOfCalendar.clone();

    while (day.isSameOrBefore(endOfCalendar)) {
      days.push(day.clone());
      day.add(1, 'day');
    }

    return days;
  };

  const calendarDays = generateCalendarDays();

  // Navigation functions
  const navigateMonth = (direction) => {
    setCurrentDate(prev => prev.clone().add(direction, 'month'));
  };

  const navigateWeek = (direction) => {
    setCurrentDate(prev => prev.clone().add(direction, 'week'));
  };

  const navigateDay = (direction) => {
    setCurrentDate(prev => prev.clone().add(direction, 'day'));
  };

  const handleNavigation = (direction) => {
    switch (viewMode) {
      case 'month':
        navigateMonth(direction);
        break;
      case 'week':
        navigateWeek(direction);
        break;
      case 'day':
        navigateDay(direction);
        break;
      default:
        break;
    }
  };

  const isToday = (date) => date.isSame(moment(), 'day');
  const isSelected = (date) => date.isSame(selectedDate, 'day');
  const isCurrentMonth = (date) => date.isSame(currentDate, 'month');

  return (
    <DashboardLayout activeMenu="Smart Scheduling">
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        {/* Apple-style Header */}
        <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-xl border-b border-gray-200/50">
          <div className="max-w-7xl mx-auto px-6 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold text-gray-900 mb-2">
                  📅 Smart Scheduling
                </h1>
                <p className="text-gray-600">
                  {loading ? 'Loading your tasks...' : `Managing ${stats.totalTasks} tasks with ${stats.pendingTasks} pending`}
                </p>
              </div>
              
              {/* View Mode Selector */}
              <div className="flex items-center gap-4">
                <div className="bg-gray-100/80 backdrop-blur-sm p-1 rounded-xl shadow-sm">
                  {['month', 'week', 'day'].map((mode) => (
                    <button
                      key={mode}
                      onClick={() => setViewMode(mode)}
                      className={`px-4 py-2 rounded-lg transition-all duration-300 ease-out capitalize ${
                        viewMode === mode
                          ? "bg-white text-blue-600 shadow-lg shadow-blue-600/20 scale-105"
                          : "text-gray-600 hover:bg-white/50"
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
                
                <button
                  onClick={() => navigate('/user/create-task')}
                  className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all duration-300 hover:scale-105 shadow-lg shadow-blue-600/25"
                >
                  <LuPlus className="w-5 h-5" />
                  Schedule Task
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            
            {/* Calendar Section */}
            <div className="lg:col-span-3">
              <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-200/30 p-8">
                
                {/* Calendar Header */}
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => handleNavigation(-1)}
                      className="flex items-center justify-center w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors duration-200"
                    >
                      <LuChevronLeft className="w-5 h-5 text-gray-600" />
                    </button>

                    <h2 className="text-2xl font-bold text-gray-900">
                      {viewMode === 'month' && currentDate.format('MMMM YYYY')}
                      {viewMode === 'week' && `${currentDate.clone().startOf('isoWeek').format('MMM D')} - ${currentDate.clone().endOf('isoWeek').format('MMM D, YYYY')}`}
                      {viewMode === 'day' && currentDate.format('dddd, MMMM D, YYYY')}
                    </h2>

                    <button
                      onClick={() => handleNavigation(1)}
                      className="flex items-center justify-center w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors duration-200"
                    >
                      <LuChevronRight className="w-5 h-5 text-gray-600" />
                    </button>
                  </div>

                  <div className="flex items-center gap-4">
                    {/* View Toggle Controls */}
                    <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
                      <button
                        onClick={() => setViewMode('month')}
                        className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200 ${
                          viewMode === 'month'
                            ? 'bg-white text-gray-900 shadow-sm'
                            : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        Month
                      </button>
                      <button
                        onClick={() => setViewMode('week')}
                        className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200 ${
                          viewMode === 'week'
                            ? 'bg-white text-gray-900 shadow-sm'
                            : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        Week
                      </button>
                      <button
                        onClick={() => setViewMode('day')}
                        className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200 ${
                          viewMode === 'day'
                            ? 'bg-white text-gray-900 shadow-sm'
                            : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        Day
                      </button>
                    </div>

                    <button
                      onClick={() => {
                        setCurrentDate(moment());
                        setSelectedDate(moment());
                      }}
                      className="px-4 py-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-colors duration-200 text-sm font-medium"
                    >
                      Today
                    </button>
                  </div>
                </div>

                {/* Calendar Grid */}
                {viewMode === 'month' && (
                  <div className="space-y-4">
                    {/* Day Headers */}
                    <div className="grid grid-cols-7 gap-2 mb-4">
                      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                        <div key={day} className="text-center text-sm font-semibold text-gray-500 py-2">
                          {day}
                        </div>
                      ))}
                    </div>
                    
                    {/* Calendar Days */}
                    <div className="grid grid-cols-7 gap-2">
                      {calendarDays.map((day, index) => {
                        const dayTasks = getTasksForDate(day);
                        const hasOverdue = dayTasks.some(task =>
                          moment(task.dueDate).isBefore(moment(), 'day') && task.status !== 'Completed'
                        );

                        return (
                          <button
                            key={index}
                            onClick={() => setSelectedDate(day)}
                            className={`
                              relative h-16 rounded-xl transition-all duration-300 ease-out hover:scale-105 border-2
                              ${isToday(day)
                                ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-600/30'
                                : isSelected(day)
                                ? 'bg-blue-100 text-blue-700 border-blue-300'
                                : isCurrentMonth(day)
                                ? 'bg-white hover:bg-gray-50 text-gray-900 border-gray-200 hover:border-gray-300'
                                : 'bg-gray-50 text-gray-400 border-gray-100'
                              }
                              ${hasOverdue ? 'ring-2 ring-red-400 ring-opacity-50' : ''}
                            `}
                          >
                            <div className="flex flex-col items-center justify-center h-full">
                              <span className={`text-sm font-semibold ${isToday(day) ? 'text-white' : ''}`}>
                                {day.format('D')}
                              </span>

                              {/* Real Task indicators */}
                              {dayTasks.length > 0 && (
                                <div className="flex gap-1 mt-1 flex-wrap justify-center max-w-full">
                                  {dayTasks.slice(0, 3).map((task, taskIndex) => (
                                    <div
                                      key={taskIndex}
                                      className={`w-1.5 h-1.5 rounded-full ${
                                        task.status === 'Completed'
                                          ? 'bg-green-500'
                                          : hasOverdue && moment(task.dueDate).isBefore(moment(), 'day')
                                          ? 'bg-red-500'
                                          : getPriorityColor(task.priority).replace('bg-', 'bg-')
                                      } ${isToday(day) ? 'opacity-80' : ''}`}
                                      title={`${task.title} - ${task.priority} Priority`}
                                    ></div>
                                  ))}
                                  {dayTasks.length > 3 && (
                                    <span className={`text-xs ${isToday(day) ? 'text-white/70' : 'text-gray-500'}`}>
                                      +{dayTasks.length - 3}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              
              {/* AI Insights */}
              <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-200/30 p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                    <LuBrain className="w-5 h-5 text-purple-600" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">AI Insights</h3>
                </div>

                <div className="space-y-3">
                  {stats.overdueTasks > 0 && (
                    <div className="p-3 bg-gradient-to-r from-red-50 to-pink-50 rounded-xl border border-red-200/50">
                      <p className="text-sm text-gray-700">
                        <span className="font-semibold text-red-700">Alert:</span> You have {stats.overdueTasks} overdue task{stats.overdueTasks > 1 ? 's' : ''}
                      </p>
                    </div>
                  )}

                  <div className="p-3 bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl border border-purple-200/50">
                    <p className="text-sm text-gray-700">
                      <span className="font-semibold text-purple-700">Optimal Focus Time:</span> {stats.focusTime}h estimated for pending tasks
                    </p>
                  </div>

                  <div className="p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200/50">
                    <p className="text-sm text-gray-700">
                      <span className="font-semibold text-green-700">Completion Rate:</span> {stats.totalTasks > 0 ? Math.round((stats.completedTasks / stats.totalTasks) * 100) : 0}% tasks completed
                    </p>
                  </div>

                  <div className="p-3 bg-gradient-to-r from-orange-50 to-yellow-50 rounded-xl border border-orange-200/50">
                    <p className="text-sm text-gray-700">
                      <span className="font-semibold text-orange-700">Suggestion:</span>
                      {stats.pendingTasks > 5
                        ? " Focus on high-priority tasks first"
                        : stats.todayTasks > 0
                        ? ` Complete ${stats.todayTasks} task${stats.todayTasks > 1 ? 's' : ''} due today`
                        : " Great job staying on track!"
                      }
                    </p>
                  </div>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-200/30 p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Task Overview</h3>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                        <LuTarget className="w-4 h-4 text-blue-600" />
                      </div>
                      <span className="text-sm text-gray-700">Total Tasks</span>
                    </div>
                    <span className="text-lg font-bold text-gray-900">{stats.totalTasks}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                        <LuCheck className="w-4 h-4 text-green-600" />
                      </div>
                      <span className="text-sm text-gray-700">Completed</span>
                    </div>
                    <span className="text-lg font-bold text-green-600">{stats.completedTasks}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
                        <LuClock className="w-4 h-4 text-yellow-600" />
                      </div>
                      <span className="text-sm text-gray-700">Pending</span>
                    </div>
                    <span className="text-lg font-bold text-yellow-600">{stats.pendingTasks}</span>
                  </div>

                  {stats.overdueTasks > 0 && (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                          <LuClock className="w-4 h-4 text-red-600" />
                        </div>
                        <span className="text-sm text-gray-700">Overdue</span>
                      </div>
                      <span className="text-lg font-bold text-red-600">{stats.overdueTasks}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                        <LuZap className="w-4 h-4 text-purple-600" />
                      </div>
                      <span className="text-sm text-gray-700">Due Today</span>
                    </div>
                    <span className="text-lg font-bold text-purple-600">{stats.todayTasks}</span>
                  </div>
                </div>
              </div>

              {/* Selected Date Tasks */}
              <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-200/30 p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">
                  {selectedDate.format('MMM D, YYYY')}
                </h3>

                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  </div>
                ) : tasks.length === 0 ? (
                  <div className="text-center py-8">
                    <LuCalendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">No Tasks Found</h3>
                    <p className="text-gray-500 text-sm mb-4">
                      Create your first task to start using AI-powered smart scheduling!
                    </p>
                    <button
                      onClick={() => navigate('/user/create-task')}
                      className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors duration-200 font-medium"
                    >
                      Create Your First Task
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {getTasksForDate(selectedDate).length === 0 ? (
                      <div className="text-center py-8">
                        <LuCalendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500 text-sm">No tasks scheduled for this date</p>
                        <p className="text-gray-400 text-xs mt-1">
                          You have {tasks.length} task{tasks.length !== 1 ? 's' : ''} total
                        </p>
                        <button
                          onClick={() => navigate('/user/create-task')}
                          className="mt-3 px-4 py-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-colors duration-200 text-sm"
                        >
                          Add Task
                        </button>
                      </div>
                    ) : (
                      getTasksForDate(selectedDate).map((task, index) => {
                        const isOverdue = moment(task.dueDate).isBefore(moment(), 'day') && task.status !== 'Completed';
                        const priorityColors = {
                          'High': 'from-red-50 to-pink-50 border-red-200/50 text-red-700',
                          'Medium': 'from-yellow-50 to-orange-50 border-yellow-200/50 text-yellow-700',
                          'Low': 'from-green-50 to-emerald-50 border-green-200/50 text-green-700'
                        };

                        return (
                          <div
                            key={task._id}
                            className={`p-3 bg-gradient-to-r ${priorityColors[task.priority] || 'from-gray-50 to-gray-100 border-gray-200/50 text-gray-700'} rounded-xl border ${isOverdue ? 'ring-2 ring-red-400 ring-opacity-30' : ''}`}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2">
                                {getTaskStatusIcon(task.status)}
                                <span className="text-sm font-semibold truncate max-w-[150px]" title={task.title}>
                                  {task.title}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className={`text-xs px-2 py-1 rounded-full ${
                                  task.priority === 'High' ? 'bg-red-100 text-red-600' :
                                  task.priority === 'Medium' ? 'bg-yellow-100 text-yellow-600' :
                                  'bg-green-100 text-green-600'
                                }`}>
                                  {task.priority}
                                </span>
                                {isOverdue && (
                                  <span className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded-full">
                                    Overdue
                                  </span>
                                )}
                              </div>
                            </div>

                            {task.description && (
                              <p className="text-xs text-gray-600 mb-2 line-clamp-2">
                                {task.description}
                              </p>
                            )}

                            <div className="flex items-center justify-between text-xs">
                              <span className="text-gray-500">
                                Status: {task.status}
                              </span>
                              {task.dueDate && (
                                <span className="text-gray-500">
                                  Due: {moment(task.dueDate).format('h:mm A')}
                                </span>
                              )}
                            </div>

                            {/* AI Schedule Button */}
                            <div className="mt-3 pt-2 border-t border-gray-200/50">
                              <button
                                onClick={() => generateAIScheduleForTask(task)}
                                disabled={loadingAiSchedule}
                                className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-colors duration-200 text-xs font-medium disabled:opacity-50"
                              >
                                <LuBrain className="w-3 h-3" />
                                {loadingAiSchedule && selectedTaskForSchedule?._id === task._id
                                  ? 'Generating...'
                                  : 'Generate AI Schedule'
                                }
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}

                    {/* AI Generated Schedule Items for Selected Date */}
                    {getAiScheduleForDate(selectedDate).length > 0 && (
                      <div className="mt-6 pt-4 border-t border-gray-200">
                        <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                          <LuBrain className="w-4 h-4 text-blue-600" />
                          AI Suggested Schedule
                        </h4>
                        <div className="space-y-2">
                          {getAiScheduleForDate(selectedDate).map((scheduleItem, index) => (
                            <div key={index} className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                              <div className="text-xs text-blue-600 font-medium mb-1">
                                {scheduleItem.taskTitle}
                              </div>
                              <div className="space-y-1">
                                {scheduleItem.tasks?.map((task, taskIndex) => (
                                  <div key={taskIndex} className="flex items-center justify-between">
                                    <span className="text-sm text-blue-800">{task.task}</span>
                                    <span className="text-xs text-blue-600 font-medium">
                                      {task.hours}h
                                    </span>
                                  </div>
                                ))}
                              </div>
                              <div className="mt-2 pt-2 border-t border-blue-200 text-xs text-blue-600">
                                Total: {scheduleItem.totalHours} hours
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Week View */}
                {viewMode === 'week' && (
                  <div className="space-y-4">
                    {/* Week Header */}
                    <div className="hidden md:grid grid-cols-7 gap-2 mb-4">
                      {Array.from({ length: 7 }, (_, i) => {
                        const day = currentDate.clone().startOf('isoWeek').add(i, 'day');
                        return (
                          <div key={i} className="text-center">
                            <div className="text-sm font-semibold text-gray-500 mb-2">
                              {day.format('ddd')}
                            </div>
                            <div className={`text-lg font-bold mb-2 ${
                              day.isSame(moment(), 'day')
                                ? 'text-blue-600'
                                : 'text-gray-900'
                            }`}>
                              {day.format('D')}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Week Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-7 gap-2 min-h-[400px]">
                      {Array.from({ length: 7 }, (_, i) => {
                        const day = currentDate.clone().startOf('isoWeek').add(i, 'day');
                        const dayTasks = getTasksForDate(day);
                        const isToday = day.isSame(moment(), 'day');
                        const isSelected = day.isSame(selectedDate, 'day');

                        return (
                          <div
                            key={i}
                            onClick={() => setSelectedDate(day)}
                            className={`p-3 rounded-xl border-2 cursor-pointer transition-all duration-200 min-h-[200px] ${
                              isSelected
                                ? 'border-blue-500 bg-blue-50'
                                : isToday
                                ? 'border-blue-300 bg-blue-25'
                                : 'border-gray-200 hover:border-gray-300 bg-white'
                            }`}
                          >
                            {/* Mobile Day Header */}
                            <div className="md:hidden mb-3 text-center">
                              <div className="text-sm font-semibold text-gray-500">
                                {day.format('ddd')}
                              </div>
                              <div className={`text-lg font-bold ${
                                day.isSame(moment(), 'day')
                                  ? 'text-blue-600'
                                  : 'text-gray-900'
                              }`}>
                                {day.format('D')}
                              </div>
                            </div>

                            <div className="space-y-2">
                              {dayTasks.length === 0 ? (
                                <div className="text-center py-8">
                                  <div className="text-gray-300 text-xs">No tasks</div>
                                  <div className="text-gray-200 text-xs mt-1">Click to add</div>
                                </div>
                              ) : (
                                <>
                                  {dayTasks.slice(0, 3).map((task) => (
                                    <div
                                      key={task._id}
                                      className="bg-white rounded-lg p-2 shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-200"
                                    >
                                      <div className="text-xs font-medium text-gray-900 truncate">
                                        {task.title}
                                      </div>
                                      <div className={`text-xs mt-1 px-2 py-0.5 rounded-full inline-block ${
                                        task.priority === 'High'
                                          ? 'bg-red-100 text-red-700'
                                          : task.priority === 'Medium'
                                          ? 'bg-yellow-100 text-yellow-700'
                                          : 'bg-green-100 text-green-700'
                                      }`}>
                                        {task.priority}
                                      </div>

                                      {/* AI Schedule Button */}
                                      <div className="mt-2">
                                        <button
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            generateAIScheduleForTask(task);
                                          }}
                                          disabled={loadingAiSchedule}
                                          className="w-full flex items-center justify-center gap-1 px-2 py-1 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded text-xs font-medium disabled:opacity-50"
                                        >
                                          <LuBrain className="w-3 h-3" />
                                          {loadingAiSchedule && selectedTaskForSchedule?._id === task._id
                                            ? 'Generating...'
                                            : 'AI Schedule'
                                          }
                                        </button>
                                      </div>
                                    </div>
                                  ))}

                                  {dayTasks.length > 3 && (
                                    <div className="text-xs text-gray-500 text-center py-1">
                                      +{dayTasks.length - 3} more
                                    </div>
                                  )}
                                </>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* AI Generated Schedule Items for Selected Date */}
                    {getAiScheduleForDate(selectedDate).length > 0 && (
                      <div className="mt-6 pt-4 border-t border-gray-200">
                        <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                          <LuBrain className="w-4 h-4 text-blue-600" />
                          AI Suggested Schedule for {selectedDate.format('dddd, MMM D')}
                        </h4>
                        <div className="space-y-2">
                          {getAiScheduleForDate(selectedDate).map((scheduleItem, index) => (
                            <div key={index} className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                              <div className="text-xs text-blue-600 font-medium mb-1">
                                {scheduleItem.taskTitle}
                              </div>
                              <div className="space-y-1">
                                {scheduleItem.tasks?.map((task, taskIndex) => (
                                  <div key={taskIndex} className="flex items-center justify-between">
                                    <span className="text-sm text-blue-800">{task.task}</span>
                                    <span className="text-xs text-blue-600 font-medium">
                                      {task.hours}h
                                    </span>
                                  </div>
                                ))}
                              </div>
                              <div className="mt-2 pt-2 border-t border-blue-200 text-xs text-blue-600">
                                Total: {scheduleItem.totalHours} hours
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Day View */}
                {viewMode === 'day' && (
                  <div className="space-y-6">
                    {/* Day Header */}
                    <div className="text-center">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {currentDate.format('dddd, MMMM D, YYYY')}
                      </h3>
                      <div className="text-sm text-gray-600">
                        {getTasksForDate(currentDate).length} task{getTasksForDate(currentDate).length !== 1 ? 's' : ''} scheduled
                      </div>
                    </div>

                    {/* Time Grid */}
                    <div className="grid grid-cols-1 gap-2">
                      {Array.from({ length: 24 }, (_, hour) => {
                        const timeSlot = moment().hour(hour).minute(0);
                        const dayTasks = getTasksForDate(currentDate);
                        const currentHour = moment().hour();
                        const isCurrentHour = currentDate.isSame(moment(), 'day') && hour === currentHour;

                        return (
                          <div
                            key={hour}
                            className={`flex border rounded-lg transition-all duration-200 ${
                              isCurrentHour
                                ? 'border-blue-300 bg-blue-50'
                                : 'border-gray-200 bg-white hover:border-gray-300'
                            }`}
                          >
                            {/* Time Column */}
                            <div className="w-16 md:w-20 p-2 md:p-3 border-r border-gray-200 text-center">
                              <div className={`text-sm font-medium ${
                                isCurrentHour ? 'text-blue-600' : 'text-gray-600'
                              }`}>
                                {timeSlot.format('h:mm')}
                              </div>
                              <div className={`text-xs ${
                                isCurrentHour ? 'text-blue-500' : 'text-gray-400'
                              }`}>
                                {timeSlot.format('A')}
                              </div>
                            </div>

                            {/* Tasks Column */}
                            <div className="flex-1 p-3">
                              {hour >= 8 && hour <= 18 ? (
                                <div className="space-y-2">
                                  {/* Show tasks for work hours */}
                                  {dayTasks.slice(0, 2).map((task, index) => (
                                    <div
                                      key={task._id}
                                      className="bg-white rounded-lg p-3 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200"
                                    >
                                      <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                          <h4 className="text-sm font-medium text-gray-900 mb-1">
                                            {task.title}
                                          </h4>
                                          <p className="text-xs text-gray-600 mb-2 line-clamp-2">
                                            {task.description}
                                          </p>
                                          <div className="flex items-center gap-2">
                                            <span className={`text-xs px-2 py-0.5 rounded-full ${
                                              task.priority === 'High'
                                                ? 'bg-red-100 text-red-700'
                                                : task.priority === 'Medium'
                                                ? 'bg-yellow-100 text-yellow-700'
                                                : 'bg-green-100 text-green-700'
                                            }`}>
                                              {task.priority}
                                            </span>
                                            <span className="text-xs text-gray-500">
                                              Due: {moment(task.dueDate).format('MMM D')}
                                            </span>
                                          </div>
                                        </div>

                                        <button
                                          onClick={() => generateAIScheduleForTask(task)}
                                          disabled={loadingAiSchedule}
                                          className="ml-3 flex items-center gap-1 px-2 py-1 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded text-xs font-medium disabled:opacity-50"
                                        >
                                          <LuBrain className="w-3 h-3" />
                                          AI
                                        </button>
                                      </div>
                                    </div>
                                  ))}

                                  {/* Placeholder for empty time slots */}
                                  {dayTasks.length === 0 && (
                                    <div className="text-center py-4">
                                      <div className="text-xs text-gray-400 mb-2">Available time slot</div>
                                      <button
                                        onClick={() => navigate('/user/create-task')}
                                        className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                                      >
                                        + Schedule task
                                      </button>
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <div className="text-center py-2">
                                  <div className="text-xs text-gray-300">
                                    {hour < 8 ? 'Early morning' : 'Evening'}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* AI Generated Schedule Items for Selected Date */}
                    {getAiScheduleForDate(currentDate).length > 0 && (
                      <div className="mt-6 pt-4 border-t border-gray-200">
                        <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                          <LuBrain className="w-4 h-4 text-blue-600" />
                          AI Suggested Schedule for Today
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {getAiScheduleForDate(currentDate).map((scheduleItem, index) => (
                            <div key={index} className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                              <div className="text-sm text-blue-600 font-medium mb-2">
                                {scheduleItem.taskTitle}
                              </div>
                              <div className="space-y-2">
                                {scheduleItem.tasks?.map((task, taskIndex) => (
                                  <div key={taskIndex} className="flex items-center justify-between bg-white rounded p-2">
                                    <span className="text-sm text-blue-800">{task.task}</span>
                                    <span className="text-xs text-blue-600 font-medium bg-blue-100 px-2 py-1 rounded">
                                      {task.hours}h
                                    </span>
                                  </div>
                                ))}
                              </div>
                              <div className="mt-3 pt-2 border-t border-blue-200 text-xs text-blue-600 font-medium">
                                Total: {scheduleItem.totalHours} hours
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Schedule Modal */}
      {showAiScheduleModal && selectedTaskForSchedule && aiSchedules[selectedTaskForSchedule._id] && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">AI Generated Schedule</h3>
                  <p className="text-sm text-gray-600 mt-1">For: {selectedTaskForSchedule.title}</p>
                </div>
                <button
                  onClick={() => setShowAiScheduleModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <LuCircle className="w-5 h-5 text-gray-500" />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto max-h-[60vh]">
              {(() => {
                const schedule = aiSchedules[selectedTaskForSchedule._id];
                return (
                  <div className="space-y-6">
                    {/* Schedule Summary */}
                    <div className="bg-blue-50 rounded-xl p-4">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600">Estimated Total Hours:</span>
                          <span className="font-semibold text-blue-700 ml-2">
                            {schedule.estimatedTotalHours || 'N/A'}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-600">Recommended Start:</span>
                          <span className="font-semibold text-blue-700 ml-2">
                            {schedule.recommendedStartDate || 'N/A'}
                          </span>
                        </div>
                      </div>
                      {schedule.scheduleReasoning && (
                        <div className="mt-3 pt-3 border-t border-blue-200">
                          <p className="text-sm text-blue-800">{schedule.scheduleReasoning}</p>
                        </div>
                      )}
                    </div>

                    {/* Daily Schedule */}
                    <div className="space-y-4">
                      <h4 className="font-semibold text-gray-900">Daily Breakdown</h4>
                      {schedule.schedule?.map((day, index) => (
                        <div key={index} className="border border-gray-200 rounded-xl p-4">
                          <div className="flex items-center justify-between mb-3">
                            <h5 className="font-medium text-gray-900">
                              Day {day.day} ({day.date})
                            </h5>
                            <span className="text-sm text-gray-600">
                              {day.totalHours} hours total
                            </span>
                          </div>
                          <div className="space-y-2">
                            {day.tasks?.map((task, taskIndex) => (
                              <div key={taskIndex} className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                                <span className="text-sm text-gray-700">{task.task}</span>
                                <span className="text-sm font-medium text-blue-600">
                                  {task.hours} hours
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>

            <div className="p-6 border-t border-gray-200 bg-gray-50">
              <div className="flex gap-3">
                <button
                  onClick={() => setShowAiScheduleModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg transition-colors duration-200"
                >
                  Close
                </button>

                <button
                  onClick={() => {
                    alert("This is a schedule preview. You can use this as a guide for planning your work!");
                  }}
                  className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors duration-200"
                >
                  Got It!
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default SmartScheduling;
