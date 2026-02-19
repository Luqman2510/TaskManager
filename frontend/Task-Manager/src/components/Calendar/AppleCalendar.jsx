import React, { useState, useMemo } from 'react';
import { LuChevronLeft, LuChevronRight, LuPlus, LuCalendarDays, LuGripVertical } from 'react-icons/lu';
import moment from 'moment';
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPaths';
import toast from 'react-hot-toast';

const AppleCalendar = ({ tasks = [], onTaskClick, onDateClick, onTaskUpdate, onCreateTask }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [draggedTask, setDraggedTask] = useState(null);
  const [dragOverDate, setDragOverDate] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);

  // Get calendar data
  const calendarData = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const dayTasks = tasks.filter(task => 
        moment(task.dueDate).format('YYYY-MM-DD') === moment(date).format('YYYY-MM-DD')
      );
      
      days.push({
        date,
        day,
        tasks: dayTasks,
        isToday: moment(date).isSame(moment(), 'day'),
        isSelected: selectedDate && moment(date).isSame(moment(selectedDate), 'day')
      });
    }
    
    return days;
  }, [currentDate, tasks, selectedDate]);

  const navigateMonth = (direction) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + direction);
    setCurrentDate(newDate);
  };

  const handleDateClick = (dayData) => {
    if (!dayData) return;
    setSelectedDate(dayData.date);
    if (onDateClick) onDateClick(dayData.date);
  };

  const handleCreateTaskForDate = (date) => {
    if (onCreateTask) {
      const formattedDate = moment(date).format('YYYY-MM-DD');
      onCreateTask(formattedDate);
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'high': return 'bg-red-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-blue-500';
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'in progress': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'pending': return 'bg-orange-100 text-orange-800 border-orange-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  // Drag and Drop Handlers
  const handleDragStart = (e, task) => {
    setDraggedTask(task);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', e.target.outerHTML);
    e.target.style.opacity = '0.5';
  };

  const handleDragEnd = (e) => {
    e.target.style.opacity = '1';
    setDraggedTask(null);
    setDragOverDate(null);
  };

  const handleDragOver = (e, date) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverDate(date);
  };

  const handleDragLeave = (e) => {
    // Only clear if we're leaving the calendar day entirely
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setDragOverDate(null);
    }
  };

  const handleDrop = async (e, targetDate) => {
    e.preventDefault();

    if (!draggedTask || !targetDate) return;

    const newDueDate = moment(targetDate).format('YYYY-MM-DD');
    const currentDueDate = moment(draggedTask.dueDate).format('YYYY-MM-DD');

    // Don't update if dropped on the same date
    if (newDueDate === currentDueDate) {
      setDraggedTask(null);
      setDragOverDate(null);
      return;
    }

    setIsUpdating(true);

    try {
      // Update task due date - send only the dueDate field
      const formattedDate = moment(targetDate).format('YYYY-MM-DD');

      console.log('Updating task:', {
        taskId: draggedTask._id,
        oldDate: draggedTask.dueDate,
        newDate: formattedDate,
        targetDate: targetDate
      });

      const response = await axiosInstance.put(
        API_PATHS.TASKS.UPDATE_TASK(draggedTask._id),
        {
          dueDate: formattedDate,
        }
      );

      console.log('Task update response:', response.data);

      if (response.status === 200) {
        toast.success(`Task moved to ${moment(targetDate).format('MMM D, YYYY')}`);

        // Call parent update function if provided
        if (onTaskUpdate) {
          onTaskUpdate();
        }
      }
    } catch (error) {
      console.error('Error updating task:', error);
      console.error('Error details:', error.response?.data);
      toast.error(`Failed to move task: ${error.response?.data?.message || error.message}`);
    } finally {
      setIsUpdating(false);
      setDraggedTask(null);
      setDragOverDate(null);
    }
  };

  const selectedDayTasks = selectedDate ?
    tasks.filter(task =>
      moment(task.dueDate).format('YYYY-MM-DD') === moment(selectedDate).format('YYYY-MM-DD')
    ) : [];

  return (
    <div className="h-full flex flex-col lg:flex-row gap-6 p-6">
      {/* Calendar Section */}
      <div className="flex-1">
        {/* Calendar Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900">
              {moment(currentDate).format('MMMM YYYY')}
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              {tasks.length} tasks this month
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigateMonth(-1)}
              className="p-2 hover:bg-gray-100 rounded-xl transition-colors duration-200"
            >
              <LuChevronLeft className="w-5 h-5 text-gray-600" />
            </button>
            
            <button
              onClick={() => setCurrentDate(new Date())}
              className="px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors duration-200"
            >
              Today
            </button>
            
            <button
              onClick={() => navigateMonth(1)}
              className="p-2 hover:bg-gray-100 rounded-xl transition-colors duration-200"
            >
              <LuChevronRight className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          {/* Day Headers */}
          <div className="grid grid-cols-7 border-b border-gray-200">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="p-4 text-center text-sm font-semibold text-gray-600 bg-gray-50">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7">
            {calendarData.map((dayData, index) => (
              <div
                key={index}
                onClick={() => handleDateClick(dayData)}
                onDragOver={(e) => dayData && handleDragOver(e, dayData.date)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => dayData && handleDrop(e, dayData.date)}
                className={`
                  group min-h-[120px] p-2 border-r border-b border-gray-100 cursor-pointer transition-all duration-200
                  ${!dayData ? 'bg-gray-50' : 'hover:bg-blue-50'}
                  ${dayData?.isSelected ? 'bg-blue-100 ring-2 ring-blue-500 ring-inset' : ''}
                  ${dragOverDate && dayData && moment(dragOverDate).isSame(dayData.date, 'day')
                    ? 'bg-green-100 ring-2 ring-green-400 ring-inset' : ''}
                  ${isUpdating ? 'pointer-events-none opacity-50' : ''}
                `}
              >
                {dayData && (
                  <>
                    {/* Day Number and Add Button */}
                    <div className="flex items-center justify-between mb-2">
                      <span className={`
                        text-sm font-semibold w-6 h-6 flex items-center justify-center rounded-full
                        ${dayData.isToday
                          ? 'bg-blue-600 text-white'
                          : dayData.isSelected
                          ? 'bg-blue-500 text-white'
                          : 'text-gray-900'
                        }
                      `}>
                        {dayData.day}
                      </span>

                      <div className="flex items-center gap-1">
                        {dayData.tasks.length > 0 && (
                          <span className="text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded-full font-medium">
                            {dayData.tasks.length}
                          </span>
                        )}

                        {/* Add Task Button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCreateTaskForDate(dayData.date);
                          }}
                          className="opacity-0 group-hover:opacity-100 w-5 h-5 bg-blue-500 hover:bg-blue-600 text-white rounded-full flex items-center justify-center transition-all duration-200 hover:scale-110"
                          title="Add task for this date"
                        >
                          <LuPlus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {/* Tasks */}
                    <div className="space-y-1">
                      {dayData.tasks.slice(0, 3).map((task, taskIndex) => (
                        <div
                          key={task._id}
                          draggable={!isUpdating}
                          onDragStart={(e) => handleDragStart(e, task)}
                          onDragEnd={handleDragEnd}
                          onClick={(e) => {
                            e.stopPropagation();
                            onTaskClick(task._id);
                          }}
                          className="group relative"
                        >
                          <div className={`
                            text-xs p-1.5 rounded-lg border cursor-move transition-all duration-200
                            ${getStatusColor(task.status)}
                            hover:shadow-sm hover:scale-105
                            ${draggedTask?._id === task._id ? 'opacity-50 scale-95' : ''}
                            ${isUpdating ? 'pointer-events-none' : ''}
                          `}>
                            <div className="flex items-center gap-1">
                              <LuGripVertical className="w-3 h-3 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                              <div className={`w-2 h-2 rounded-full ${getPriorityColor(task.priority)}`}></div>
                              <span className="font-medium truncate flex-1">
                                {task.title}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                      
                      {dayData.tasks.length > 3 && (
                        <div className="text-xs text-gray-500 text-center py-1">
                          +{dayData.tasks.length - 3} more
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Selected Day Details */}
      <div className="lg:w-80">
        <div className="bg-white rounded-2xl border border-gray-200 p-6 sticky top-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              {selectedDate ? moment(selectedDate).format('MMM D, YYYY') : 'Select a date'}
            </h3>
            {selectedDate && (
              <button
                onClick={() => handleCreateTaskForDate(selectedDate)}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-xl transition-all duration-200 hover:scale-105"
                title="Create task for this date"
              >
                <LuPlus className="w-4 h-4" />
                Add Task
              </button>
            )}
          </div>

          {selectedDate ? (
            selectedDayTasks.length > 0 ? (
              <div className="space-y-3">
                {selectedDayTasks.map((task) => (
                  <div
                    key={task._id}
                    onClick={() => onTaskClick(task._id)}
                    className="p-3 border border-gray-200 rounded-xl hover:border-blue-300 hover:shadow-sm transition-all duration-200 cursor-pointer group"
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-3 h-3 rounded-full mt-1 ${getPriorityColor(task.priority)}`}></div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-gray-900 group-hover:text-blue-600 transition-colors duration-200">
                          {task.title}
                        </h4>
                        <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                          {task.description}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className={`text-xs px-2 py-1 rounded-full border ${getStatusColor(task.status)}`}>
                            {task.status}
                          </span>
                          <span className="text-xs text-gray-500">
                            {task.priority} Priority
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <LuPlus className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-gray-600 text-sm mb-4">
                  No tasks scheduled for this day
                </p>
                <button
                  onClick={() => handleCreateTaskForDate(selectedDate)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-lg shadow-blue-600/25 hover:shadow-blue-600/40 transition-all duration-300 ease-out hover:scale-105"
                >
                  <LuPlus className="w-4 h-4" />
                  Create Task
                </button>
              </div>
            )
          ) : (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <LuCalendarDays className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-600 text-sm">
                Click on a date to view tasks
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AppleCalendar;
