import React, { useState } from "react";
import { Calendar, momentLocalizer } from "react-big-calendar";
import moment from "moment";
import Modal from "react-modal";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";
import "react-big-calendar/lib/css/react-big-calendar.css";
import withDragAndDrop from "react-big-calendar/lib/addons/dragAndDrop";
import "react-big-calendar/lib/addons/dragAndDrop/styles.css";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { X } from "lucide-react";
import "../../styles/calender.css";

const localizer = momentLocalizer(moment);
const DragAndDropCalendar = withDragAndDrop(Calendar);

const statusColors = {
  Pending: "#fbbf24",
  "In Progress": "#3b82f6",
  Completed: "#10b981",
};

export default function CalendarTaskManager({ tasks, onTaskClick })
 {
  const [calDate, setCalDate] = useState(new Date());
  const [calView, setCalView] = useState("month");
  const [selectedTask, setSelectedTask] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newTaskDate, setNewTaskDate] = useState(null);
  const [newTaskData, setNewTaskData] = useState({
    title: "",
    description: "",
    priority: "Low",
    dueDate: null,
    assignedTo: [],
    todoChecklist: [],
    attachments: [],
    status: "Pending",
  });

  const [allEvents, setAllEvents] = useState(
    tasks.map((task) => ({
      id: task._id,
      title: task.title,
      start: new Date(task.dueDate),
      end: new Date(task.dueDate),
      status: task.status,
      fullTask: task,
    }))
  );

  const closeModal = () => {
    setModalOpen(false);
    setSelectedTask(null);
  };

  const eventStyleGetter = (event) => ({
    style: {
      backgroundColor: statusColors[event.status] || "#9ca3af",
      color: "white",
      borderRadius: "8px",
      padding: "4px",
      border: "none",
      fontWeight: 500,
    },
  });

  const handleSelectEvent = (event) => {
  if (onTaskClick) {
    onTaskClick(event.fullTask._id); // 👈 Pass the ID to navigate
  } else {
    setSelectedTask(event.fullTask);
    setModalOpen(true);
  }
};



  const updateDueDate = async (taskId, newDate) => {
    try {
      await axiosInstance.put(API_PATHS.TASKS.UPDATE_TASK(taskId), {
        dueDate: newDate.toISOString(),
      });
      toast.success("✅ Due date updated successfully!");
    } catch (error) {
      toast.error("❌ Failed to update due date");
    }
  };

  const handleEventDrop = async ({ event, start }) => {
    const updatedEvents = allEvents.map((ev) =>
      ev.id === event.id ? { ...ev, start, end: start } : ev
    );
    setAllEvents(updatedEvents);
    await updateDueDate(event.id, start);
  };

  const handleEventResize = async ({ event, start }) => {
    const updatedEvents = allEvents.map((ev) =>
      ev.id === event.id ? { ...ev, start, end: start } : ev
    );
    setAllEvents(updatedEvents);
    await updateDueDate(event.id, start);
  };

  const handleSelectSlot = (slotInfo) => {
    setNewTaskDate(slotInfo.start);
    setCreateModalOpen(true);
  };

  const handleCreateTask = async () => {
    if (!newTaskData.title) {
      toast.error("❌ Task title is required.");
      return;
    }
    try {
      const response = await axiosInstance.post(API_PATHS.TASKS.CREATE_TASK, {
        ...newTaskData,
        dueDate: newTaskDate.toISOString(),
      });
      const createdTask = response.data;
      setAllEvents((prev) => [
        ...prev,
        {
          id: createdTask._id,
          title: createdTask.title,
          start: new Date(createdTask.dueDate),
          end: new Date(createdTask.dueDate),
          status: createdTask.status,
          fullTask: createdTask,
        },
      ]);
      toast.success("✅ Task created successfully!");
      setCreateModalOpen(false);
      setNewTaskData({
        title: "",
        description: "",
        priority: "Low",
        dueDate: null,
        assignedTo: [],
        todoChecklist: [],
        attachments: [],
        status: "Pending",
      });
    } catch (error) {
      toast.error("❌ Failed to create task.");
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-4 md:p-6 mt-4 border border-gray-200">
      <ToastContainer position="top-right" autoClose={3000} />
      <h3 className="text-lg font-semibold mb-4 text-gray-800">📅 Calendar View</h3>

      <div className="h-[80vh] overflow-hidden">
        <DragAndDropCalendar
          localizer={localizer}
          events={allEvents}
          startAccessor="start"
          endAccessor="end"
          date={calDate}
          view={calView}
          onNavigate={setCalDate}
          onView={setCalView}
          onSelectEvent={handleSelectEvent}
          onSelectSlot={handleSelectSlot}
          selectable
          eventPropGetter={eventStyleGetter}
          resizable
          onEventDrop={handleEventDrop}
          onEventResize={handleEventResize}
          className="calendar-custom"
        />
      </div>

      {/* Task Detail Modal */}
      <Modal
        isOpen={modalOpen && selectedTask !== null}
        onRequestClose={closeModal}
        contentLabel="Task Details"
        className="bg-white w-full max-w-md mx-auto mt-28 rounded-2xl shadow-xl p-6 outline-none animate-fadeIn transition-all duration-300"
        overlayClassName="fixed inset-0 bg-black bg-opacity-50 flex items-start justify-center z-50 backdrop-blur-sm"
        ariaHideApp={false}
      >
        {selectedTask && (
          <div className="relative space-y-4">
            <button onClick={closeModal} className="absolute top-3 right-3 text-gray-400 hover:text-gray-700 transition">
              <X size={20} />
            </button>
            <h2 className="text-2xl font-bold text-gray-800">{selectedTask.title}</h2>
            <div className="flex flex-wrap gap-2">
              <span className={`px-3 py-1 text-sm rounded-full font-medium text-white ${
                selectedTask.status === "Pending"
                  ? "bg-yellow-500"
                  : selectedTask.status === "In Progress"
                  ? "bg-blue-500"
                  : "bg-green-500"
              }`}>{selectedTask.status}</span>
              <span className={`px-3 py-1 text-sm rounded-full font-medium text-white ${
                selectedTask.priority === "High"
                  ? "bg-red-500"
                  : selectedTask.priority === "Medium"
                  ? "bg-orange-500"
                  : "bg-purple-500"
              }`}>{selectedTask.priority}</span>
            </div>
            <div className="text-sm text-gray-500">
              <strong className="text-gray-700">Due:</strong> {moment(selectedTask.dueDate).format("dddd, MMMM D, YYYY")}
            </div>
            <div className="text-sm text-gray-500">
              <strong className="text-gray-700">Assigned To:</strong>{" "}
              {selectedTask.assignedTo && selectedTask.assignedTo.length > 0
                ? selectedTask.assignedTo.join(", ")
                : "Unassigned"}
            </div>
            {selectedTask.description && (
              <p className="text-gray-600 whitespace-pre-line leading-relaxed">{selectedTask.description}</p>
            )}
            <div className="pt-4 flex justify-end">
              <button onClick={closeModal} className="px-4 py-2 bg-gray-800 text-white hover:bg-gray-900 transition-all rounded-lg shadow-sm">
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Create Task Modal */}
      <Modal
        isOpen={createModalOpen}
        onRequestClose={() => setCreateModalOpen(false)}
        contentLabel="Create Task"
        className="bg-white w-full max-w-md mx-auto mt-28 rounded-2xl shadow-xl p-6 outline-none transition-all"
        overlayClassName="fixed inset-0 bg-black bg-opacity-50 flex items-start justify-center z-50 backdrop-blur-sm"
        ariaHideApp={false}
      >
        <h2 className="text-xl font-bold text-gray-800 mb-4">📝 Create New Task</h2>
        <div className="space-y-3">
          <input type="text" placeholder="Title" value={newTaskData.title} onChange={(e) => setNewTaskData({ ...newTaskData, title: e.target.value })} className="w-full p-2 border rounded-md" />
          <textarea placeholder="Description" rows={3} value={newTaskData.description} onChange={(e) => setNewTaskData({ ...newTaskData, description: e.target.value })} className="w-full p-2 border rounded-md" />

          <div className="flex gap-3">
            <select value={newTaskData.status} onChange={(e) => setNewTaskData({ ...newTaskData, status: e.target.value })} className="p-2 border rounded-md w-1/2">
              <option>Pending</option>
              <option>In Progress</option>
              <option>Completed</option>
            </select>
            <select value={newTaskData.priority} onChange={(e) => setNewTaskData({ ...newTaskData, priority: e.target.value })} className="p-2 border rounded-md w-1/2">
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
          </div>

          <input type="text" placeholder="Assigned To (comma-separated)" value={newTaskData.assignedTo.join(", ")} onChange={(e) => setNewTaskData({ ...newTaskData, assignedTo: e.target.value.split(",").map(s => s.trim()) })} className="w-full p-2 border rounded-md" />

          <div className="space-y-2">
            <label className="text-sm font-semibold">Checklist</label>
            {newTaskData.todoChecklist.map((item, idx) => (
              <div key={idx} className="flex gap-2">
                <input type="text" value={item} onChange={(e) => {
                  const updated = [...newTaskData.todoChecklist];
                  updated[idx] = e.target.value;
                  setNewTaskData({ ...newTaskData, todoChecklist: updated });
                }} className="flex-grow p-2 border rounded-md" />
                <button type="button" onClick={() => {
                  const updated = newTaskData.todoChecklist.filter((_, i) => i !== idx);
                  setNewTaskData({ ...newTaskData, todoChecklist: updated });
                }} className="text-red-500">✕</button>
              </div>
            ))}
            <button type="button" onClick={() => setNewTaskData({ ...newTaskData, todoChecklist: [...newTaskData.todoChecklist, ""] })} className="text-blue-500 text-sm">+ Add checklist item</button>
          </div>

          <div>
            <label className="text-sm font-semibold">Attachments</label>
            <input type="file" multiple onChange={(e) => setNewTaskData({ ...newTaskData, attachments: Array.from(e.target.files) })} className="w-full" />
          </div>

          <div className="text-sm text-gray-500">
            <strong>Due:</strong> {moment(newTaskDate).format("dddd, MMMM D, YYYY")}
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <button onClick={() => setCreateModalOpen(false)} className="px-4 py-2 text-gray-600 hover:text-gray-800">Cancel</button>
            <button onClick={handleCreateTask} className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-md">Create</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
