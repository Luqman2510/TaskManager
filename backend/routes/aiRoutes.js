// routes/aiRoutes.js
import express from "express";
import {
  generatePrioritization,
  generatePrioritizationExplanation,
  generateSchedule,
} from "../controllers/aiController.js";
import { protect } from "../middlewares/authMiddleware.js";


const router = express.Router();

// POST /api/ai/generate-prioritization
router.post("/generate-prioritization",  generatePrioritization);

// POST /api/ai/generate-explanation
router.post("/generate-explanation", protect, generatePrioritizationExplanation);

// POST /api/ai/generate-schedule
router.post("/generate-schedule", protect, generateSchedule);

export default router;
