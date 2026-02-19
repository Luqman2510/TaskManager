import express from "express";
import { protect } from "../middlewares/authMiddleware.js";
import { exportTasksReport, exportUsersReport } from "../controllers/reportController.js";

const router = express.Router();

router.get("/export/tasks", protect, exportTasksReport); // Export all tasks as Excel/PDF
router.get("/export/users", protect, exportUsersReport); // Export user-task report

export default router;
