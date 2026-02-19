import React, { useEffect, useState } from "react";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import { PRIORITY_DATA } from "../../utils/data";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";
import toast from "react-hot-toast";
import { useLocation, useNavigate } from "react-router-dom";
import moment from "moment";
import { LuTrash2, LuCalendar, LuChevronLeft, LuChevronRight } from "react-icons/lu";
import SelectDropdown from "../../components/Inputs/SelectDropdown";
import SelectUsers from "../../components/Inputs/SelectUsers";
import TodoListInput from "../../components/Inputs/TodoListInput";
import AddAttachmentsInput from "../../components/Inputs/AddAttachmentsInput";
import DeleteAlert from "../../components/DeleteAlert";
import Modal from "../../components/Modal";
import { useNotifications } from "../../contexts/NotificationContext";

const CreateTask = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { refreshNotifications } = useNotifications();

  // Get taskId from URL params or location state
  const urlParams = new URLSearchParams(location.search);
  const editTaskId = urlParams.get('edit');
  const { taskId: stateTaskId, prefilledDueDate, fromCalendar } = location.state || {};
  const taskId = editTaskId || stateTaskId;

  const [taskData, setTaskData] = useState({
    title: "",
    description: "",
    priority: "Low",
    dueDate: prefilledDueDate || "",
    assignedTo: [],
    todoChecklist: [],
    attachments: [],
  });

  const [currentTask, setCurrentTask] = useState(null);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [openDeleteAlert, setOpenDeleteAlert] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [calendarDate, setCalendarDate] = useState(new Date());

  const [aiSchedule, setAiSchedule] = useState(null);
  const [showSchedule, setShowSchedule] = useState(false);
  const [loadingSchedule, setLoadingSchedule] = useState(false);

  const handleValueChange = (key, value) => {
    setTaskData((prevData) => ({ ...prevData, [key]: value }));
  };

  const clearData = () => {
    //reset form
    setTaskData({
      title: "",
      description: "",
      priority: "Low",
      dueDate: "",
      assignedTo: [],
      todoChecklist: [],
      attachments: [],
    });
  };

  // Create Task
  const createTask = async () => {
    setLoading(true);

    try {
      const todolist = taskData.todoChecklist?.map((item) => ({
        text: item,
        completed: false,
      }));

      const payload = {
        ...taskData,
        dueDate: new Date(taskData.dueDate).toISOString(),
        todoChecklist: todolist,
      };

      console.log("Creating task with payload:", payload);

      const response = await axiosInstance.post(API_PATHS.TASKS.CREATE_TASK, payload);

      console.log("Task creation response:", response.data);
      toast.success("Task Created Successfully");

      // Refresh notifications in case task creation triggered gamification notifications
      setTimeout(() => refreshNotifications(), 1000);

      clearData();
    } catch (error) {
      console.error("Error creating task:", error);
      console.error("Error response:", error.response?.data);
      toast.error(error.response?.data?.message || "Failed to create task");
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  // Update Task
  const updateTask = async () => {
    setLoading(true);

    try {
      const todolist = taskData.todoChecklist?.map((item) => {
        const prevTodoChecklist = currentTask?.todoChecklist || [];
        const matchedTask = prevTodoChecklist.find((task) => task.text == item);

        return {
          text: item,
          completed: matchedTask ? matchedTask.completed : false,
        };
      });

      const response = await axiosInstance.put(
        API_PATHS.TASKS.UPDATE_TASK(taskId),
        {
          ...taskData,
          dueDate: new Date(taskData.dueDate).toISOString(),
          todoChecklist: todolist,
        }
      );

      toast.success("Task Updated Successfully");

      // Refresh notifications in case task update triggered gamification notifications
      setTimeout(() => refreshNotifications(), 1000);

      // Navigate back to task details page
      navigate(`/user/task-details/${taskId}`);
    } catch (error) {
      console.error("Error updating task:", error);
      toast.error(error.response?.data?.message || "Failed to update task");
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    setError(null);

    // Input validation
    if (!taskData.title.trim()) {
      setError("Title is required.");
      return;
    }
    if (!taskData.description.trim()) {
      setError("Description is required.");
      return;
    }
    if (!taskData.dueDate || taskData.dueDate.trim() === "") {
      setError("Due date is required.");
      return;
    }

    // Assignment is now optional - users can create personal tasks

    if (taskData.todoChecklist?.length === 0) {
      setError("Add atleast one todo task");
      return;
    }

    if (taskId) {
      updateTask();
      return;
    }

    createTask();
  };

  // get Task info by ID
  const getTaskDetailsByID = async () => {
    try {
      const response = await axiosInstance.get(
        API_PATHS.TASKS.GET_TASK_BY_ID(taskId)
      );

      if (response.data) {
        const taskInfo = response.data;
        setCurrentTask(taskInfo);

        setTaskData((prevState) => ({
          title: taskInfo.title,
          description: taskInfo.description,
          priority: taskInfo.priority,
          dueDate: taskInfo.dueDate
            ? moment(taskInfo.dueDate).format("YYYY-MM-DD")
            : "",
          assignedTo: taskInfo?.assignedTo?.map((item) => item?._id) || [],
          todoChecklist:
            taskInfo?.todoChecklist?.map((item) => item?.text) || [],
          attachments: taskInfo?.attachments || [],
        }));
      }
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

  // Delete Task
  const deleteTask = async () => {
    try {
      await axiosInstance.delete(API_PATHS.TASKS.DELETE_TASK(taskId));

      setOpenDeleteAlert(false);
      toast.success("Task details deleted successfully");
      navigate('/tasks')
    } catch (error) {
      console.error(
        "Error deleting:",
        error.response?.data?.message || error.message
      );
    }
  };

  const generateAISchedule = async () => {
    if (!taskData.title || !taskData.dueDate) {
      alert("Please fill in task title and due date first");
      return;
    }

    setLoadingSchedule(true);
    try {
      // Fetch user's existing tasks to avoid conflicts
      const userTasksResponse = await axiosInstance.get(`/api/tasks/user/${user._id}`);
      const userTasks = userTasksResponse.data.tasks || [];

      const response = await axiosInstance.post(API_PATHS.AI.GENERATE_SCHEDULE, {
        title: taskData.title,
        description: taskData.description,
        priority: taskData.priority,
        dueDate: taskData.dueDate,
        todoChecklist: taskData.todoChecklist || [],
        userTasks: userTasks.map(task => ({
          title: task.title,
          dueDate: task.dueDate,
          priority: task.priority,
          status: task.status
        }))
      });

      if (response.data.success) {
        setAiSchedule(response.data);
        setShowSchedule(true);
        alert("AI schedule generated successfully! Check the Smart Scheduling page to view your personalized schedule.");
      } else {
        throw new Error(response.data.message || "Failed to generate schedule");
      }
    } catch (error) {
      console.error('Failed to generate AI schedule:', error);
      alert("Failed to generate AI schedule. Please try again.");
    } finally {
      setLoadingSchedule(false);
    }
  };

  useEffect(() => {
    if (taskId) {
      getTaskDetailsByID(taskId);
    }

    return () => {};
  }, [taskId]);

  return (
    <DashboardLayout activeMenu={taskId ? "My Tasks" : "Create Task"}>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
        {/* Apple-style Header */}
        <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-xl border-b border-gray-200/50">
          <div className="max-w-4xl mx-auto px-6 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-semibold text-gray-900 leading-tight">
                  {taskId ? "Update Task" : "Create Task"}
                </h1>
                <p className="text-gray-600 mt-1">
                  {taskId
                    ? "Modify your task details"
                    : fromCalendar
                    ? `Create a new task for ${moment(prefilledDueDate).format('MMM D, YYYY')}`
                    : "Create a new task"
                  }
                </p>
              </div>

              {taskId && (
                <button
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl border border-red-200 hover:border-red-300 transition-all duration-300 ease-out hover:scale-105"
                  onClick={() => setOpenDeleteAlert(true)}
                >
                  <LuTrash2 className="w-4 h-4" /> Delete Task
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Apple-style Content */}
        <div className="max-w-4xl mx-auto px-6 py-8">
          <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-200/30 overflow-hidden">
            <div className="p-8 space-y-8">

              {/* Apple-style Task Title */}
              <div className="space-y-3">
                <label className="text-lg font-semibold text-gray-900">
                  Task Title
                </label>
                <input
                  placeholder="Enter a descriptive title for your task"
                  className="w-full px-4 py-4 text-base text-gray-900 bg-gray-50/50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 placeholder-gray-500"
                  value={taskData.title}
                  onChange={({ target }) =>
                    handleValueChange("title", target.value)
                  }
                />
              </div>

              {/* Apple-style Description */}
              <div className="space-y-3">
                <label className="text-lg font-semibold text-gray-900">
                  Description
                </label>
                <textarea
                  placeholder="Provide detailed information about this task"
                  className="w-full px-4 py-4 text-base text-gray-900 bg-gray-50/50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 placeholder-gray-500 resize-none"
                  rows="4"
                  value={taskData.description}
                  onChange={({ target }) =>
                    handleValueChange("description", target.value)
                  }
                />
              </div>

              {/* Apple-style Form Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Priority */}
                <div className="space-y-3">
                  <label className="text-lg font-semibold text-gray-900">
                    Priority
                  </label>
                  <div className="relative">
                    <SelectDropdown
                      options={PRIORITY_DATA}
                      value={taskData.priority}
                      onChange={(value) => handleValueChange("priority", value)}
                      placeholder="Select Priority"
                    />
                  </div>
                </div>

                {/* Apple-style Due Date */}
                <div className="space-y-3">
                  <label className="text-lg font-semibold text-gray-900">
                    Due Date
                  </label>
                  <AppleDatePicker
                    value={taskData.dueDate}
                    onChange={(date) => handleValueChange("dueDate", date)}
                    showCalendar={showCalendar}
                    setShowCalendar={setShowCalendar}
                    calendarDate={calendarDate}
                    setCalendarDate={setCalendarDate}
                  />
                </div>

                {/* Assign To */}
                <div className="space-y-3">
                  <label className="text-lg font-semibold text-gray-900">
                    Assign To <span className="text-sm font-normal text-gray-500">(Optional)</span>
                  </label>
                  <SelectUsers
                    selectedUsers={taskData.assignedTo}
                    setSelectedUsers={(value) => {
                      handleValueChange("assignedTo", value);
                    }}
                  />
                </div>
              </div>

              {/* Apple-style Todo Checklist */}
              <div className="space-y-3">
                <label className="text-lg font-semibold text-gray-900">
                  Todo Checklist
                </label>
                <div className="bg-gray-50/50 rounded-2xl border border-gray-200 p-4">
                  <TodoListInput
                    todoList={taskData?.todoChecklist}
                    setTodoList={(value) =>
                      handleValueChange("todoChecklist", value)
                    }
                  />
                </div>
              </div>

              {/* Apple-style Attachments */}
              <div className="space-y-3">
                <label className="text-lg font-semibold text-gray-900">
                  Attachments
                </label>
                <div className="bg-gray-50/50 rounded-2xl border border-gray-200 p-4">
                  <AddAttachmentsInput
                    attachments={taskData?.attachments}
                    setAttachments={(value) =>
                      handleValueChange("attachments", value)
                    }
                  />
                </div>
              </div>

              {/* Apple-style Error Message */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-4">
                  <p className="text-sm font-medium text-red-700 flex items-center gap-2">
                    <span className="text-red-500">⚠️</span>
                    {error}
                  </p>
                </div>
              )}

              {/* Apple-style Submit Button */}
              <div className="flex justify-end pt-4">
                <button
                  className={`inline-flex items-center gap-3 px-8 py-4 text-base font-semibold text-white rounded-2xl shadow-lg transition-all duration-300 ease-out hover:scale-105 ${
                    loading
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/25 hover:shadow-blue-600/40'
                  }`}
                  onClick={handleSubmit}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Processing...
                    </>
                  ) : (
                    <>
                      {taskId ? "✏️ Update Task" : "✨ Create Task"}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Modal
        isOpen={openDeleteAlert}
        onClose={() => setOpenDeleteAlert(false)}
        title="Delete Task"
      >
        <DeleteAlert
          content="Are you sure you want to delete this task?"
          onDelete={() => deleteTask()}
        />
      </Modal>

    </DashboardLayout>
  );
};

// Apple-style Date Picker Component
const AppleDatePicker = ({
  value,
  onChange,
  showCalendar,
  setShowCalendar,
  calendarDate,
  setCalendarDate
}) => {
  const formatDisplayDate = (dateString) => {
    if (!dateString) return "Select date";
    return moment(dateString).format("MMM D, YYYY");
  };

  const handleDateSelect = (date) => {
    const formattedDate = moment(date).format("YYYY-MM-DD");
    onChange(formattedDate);
    setShowCalendar(false);
  };

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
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
      days.push(new Date(year, month, day));
    }

    return days;
  };

  const navigateMonth = (direction) => {
    const newDate = new Date(calendarDate);
    newDate.setMonth(newDate.getMonth() + direction);
    setCalendarDate(newDate);
  };

  const isToday = (date) => {
    const today = new Date();
    return date &&
           date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear();
  };

  const isSelected = (date) => {
    if (!value || !date) return false;
    const selectedDate = new Date(value);
    return date.getDate() === selectedDate.getDate() &&
           date.getMonth() === selectedDate.getMonth() &&
           date.getFullYear() === selectedDate.getFullYear();
  };

  return (
    <div className="relative">
      {/* Date Input Button */}
      <button
        type="button"
        onClick={() => setShowCalendar(!showCalendar)}
        className="w-full px-4 py-4 text-base text-left bg-gray-50/50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 hover:bg-gray-100/50 flex items-center justify-between"
      >
        <span className={value ? "text-gray-900" : "text-gray-500"}>
          {formatDisplayDate(value)}
        </span>
        <LuCalendar className="w-5 h-5 text-gray-400" />
      </button>

      {/* Apple-style Calendar Dropdown */}
      {showCalendar && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white/95 backdrop-blur-xl border border-gray-200/50 rounded-3xl shadow-2xl shadow-gray-200/50 z-50 overflow-hidden">
          {/* Calendar Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-100">
            <button
              type="button"
              onClick={() => navigateMonth(-1)}
              className="p-2 hover:bg-gray-100 rounded-xl transition-colors duration-200"
            >
              <LuChevronLeft className="w-5 h-5 text-gray-600" />
            </button>

            <h3 className="text-lg font-semibold text-gray-900">
              {moment(calendarDate).format("MMMM YYYY")}
            </h3>

            <button
              type="button"
              onClick={() => navigateMonth(1)}
              className="p-2 hover:bg-gray-100 rounded-xl transition-colors duration-200"
            >
              <LuChevronRight className="w-5 h-5 text-gray-600" />
            </button>
          </div>

          {/* Calendar Grid */}
          <div className="p-4">
            {/* Day Headers */}
            <div className="grid grid-cols-7 gap-1 mb-2">
              {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
                <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Days */}
            <div className="grid grid-cols-7 gap-1">
              {getDaysInMonth(calendarDate).map((date, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => date && handleDateSelect(date)}
                  disabled={!date}
                  className={`
                    h-10 w-10 rounded-xl text-sm font-medium transition-all duration-200 flex items-center justify-center
                    ${!date ? 'invisible' : ''}
                    ${isSelected(date)
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
                      : isToday(date)
                      ? 'bg-blue-100 text-blue-700 font-semibold'
                      : 'text-gray-700 hover:bg-gray-100'
                    }
                  `}
                >
                  {date?.getDate()}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="border-t border-gray-100 p-4 flex gap-2">
            <button
              type="button"
              onClick={() => handleDateSelect(new Date())}
              className="px-3 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-xl hover:bg-blue-100 transition-colors duration-200"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => {
                onChange("");
                setShowCalendar(false);
              }}
              className="px-3 py-2 text-sm font-medium text-gray-600 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors duration-200"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Backdrop to close calendar */}
      {showCalendar && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowCalendar(false)}
        />
      )}
    </div>
  );
};

export default CreateTask;


