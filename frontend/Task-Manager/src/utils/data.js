import {
  LuLayoutDashboard,
  LuClipboardCheck,
  LuSquarePlus,
  LuLogOut,
  LuUsers,
  LuImage,
  LuTrendingUp,
  LuBrain,
  LuCalendar,
  LuBell
} from "react-icons/lu";

export const SIDE_MENU_DATA  = [
  {
    id: "01",
    label: "Dashboard",
    icon: LuLayoutDashboard,
    path: "/user/dashboard",
  },
  {
    id: "02",
    label: "My Tasks",
    icon: LuClipboardCheck,
    path: "/user/my-tasks",
  },
  {
    id: "03",
    label: "Create Task",
    icon: LuSquarePlus,
    path: "/user/create-task",
  },
  {
    id: "04",
    label: "Team Members",
    icon: LuUsers,
    path: "/user/team",
  },

  {
    id: "05",
    label: "Collaboration Ranking",
    icon: LuTrendingUp,
    path: "/user/collaboration-ranking",
  },
  {
    id: "06",
    label: "Smart Scheduling",
    icon: LuCalendar,
    path: "/user/smart-scheduling",
  },
  {
    id: "07",
    label: "Gallery",              // ✅ New Menu Item
    icon: LuImage,                 // ✅ Uses gallery/image icon
    path: "/user/gallery",        // ✅ This route must exist
  },
  {
    id: "08",
    label: "Notifications",
    icon: LuBell,
    path: "/user/notifications",
  },
];

export const PRIORITY_DATA = [
  { label: "Low", value: "Low" },
  { label: "Medium", value: "Medium" },
  { label: "High", value: "High" },
];

export const STATUS_DATA = [
  { label: "Pending", value: "Pending" },
  { label: "In Progress", value: "In Progress" },
  { label: "Completed", value: "Completed" },
];
