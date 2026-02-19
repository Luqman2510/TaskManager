import dotenv from "dotenv";
dotenv.config();

import { GoogleGenerativeAI } from "@google/generative-ai"; // ✅ Correct package name

import {
  generatePrioritizationPrompt,
  generatePrioritizationExplanationPrompt,
  generateSchedulePrompt,
} from "../utils/prompt.js";



console.log("✅ Gemini API Key:", process.env.GEMINI_API_KEY);
const ai = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const generatePrioritization = async (req, res) => {
  try {
    const { title, description, priority, dueDate, assignedTo, todoChecklist } = req.body;

    // Use basic prioritization prompt
    const prompt = generatePrioritizationPrompt(
      title,
      description,
      priority,
      dueDate,
      assignedTo,
      [],
      todoChecklist
    );

    console.log("🧠 Prompt Sent to Gemini:\n", prompt);

    const model = ai.getGenerativeModel({ model: "gemini-1.5-pro" });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text().trim();

    console.log("📩 Gemini Response:\n", text);

    // Parse enhanced response format
    const parseResponseLine = (text, prefix) => {
      const line = text.split("\n").find((line) => line.startsWith(prefix));
      return line?.split(prefix)[1]?.trim() || null;
    };

    const aiPriority = parseResponseLine(text, "AI Priority:");
    const userPriority = parseResponseLine(text, "User Priority:");
    const priorityMatch = parseResponseLine(text, "Priority Match:");
    const recommendedPriority = parseResponseLine(text, "Recommended Priority:");
    const priorityReasoning = parseResponseLine(text, "Priority Reasoning:");

    const estimatedDuration = parseResponseLine(text, "Estimated Duration:");
    const suggestedDatesRaw = parseResponseLine(text, "Suggested Start Date(s):");
    const startDateReasoning = parseResponseLine(text, "Start Date Reasoning:");

    const workloadBreakdown = parseResponseLine(text, "Workload Breakdown:");
    const riskAssessment = parseResponseLine(text, "Risk Assessment:");



    // Process suggested dates
    let suggestedDates = suggestedDatesRaw
      ?.split(",")
      .map((d) => d.trim()) || [];

    // Filter out past dates
    const today = new Date();
    suggestedDates = suggestedDates.filter((dateStr) => {
      try {
        const [day, month, year] = dateStr.split("/").map(Number);
        const date = new Date(year, month - 1, day);
        return date >= today;
      } catch {
        return false;
      }
    });

    // Fallback to tomorrow if no valid dates
    if (suggestedDates.length === 0) {
      const fallback = new Date();
      fallback.setDate(fallback.getDate() + 1);
      const day = String(fallback.getDate()).padStart(2, '0');
      const month = String(fallback.getMonth() + 1).padStart(2, '0');
      const year = fallback.getFullYear();
      suggestedDates = [`${day}/${month}/${year}`];
    }

    // Basic response with priority analysis
    res.status(200).json({
      // Priority Analysis
      aiPriority: aiPriority || "Medium",
      userPriority: userPriority || priority,
      priorityMatch: priorityMatch || "UNKNOWN",
      recommendedPriority: recommendedPriority || aiPriority || "Medium",
      priorityReasoning: priorityReasoning || "Analysis not available",

      // Scheduling
      suggestedDates,
      startDateReasoning: startDateReasoning || "Optimal timing based on due date",
      estimatedDuration: estimatedDuration || "30 minutes",

      // Analysis
      workloadBreakdown: workloadBreakdown || "Standard complexity",
      riskAssessment: riskAssessment || "Low risk",

      // Legacy support
      priority: recommendedPriority || aiPriority || "Medium"
    });
  } catch (error) {
    console.error("❌ AI Error:", error);
    res.status(500).json({
      message: "Failed to generate Task Prioritization",
      error: error.message,
    });
  }
};




const generatePrioritizationExplanation = async (req, res) => {
  try {
    const { title, description, priority, dueDate, assignedTo, attachments, todoChecklist } =
      req.body;

    const prompt = generatePrioritizationExplanationPrompt(
      title,
      description,
      priority,
      dueDate,
      assignedTo,
      attachments,
      todoChecklist
    );

    const model = ai.getGenerativeModel({ model: "gemini-1.5-pro" });

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text().trim();

    res.status(200).json({ explanation: text });
  } catch (error) {
    res.status(500).json({
      message: "Failed to generate Task Prioritization Explanation",
      error: error.message,
    });
  }
};

const generateSchedule = async (req, res) => {
  try {
    const { title, description, priority, dueDate, todoChecklist, userTasks } = req.body;

    // Generate the schedule prompt
    const prompt = generateSchedulePrompt(
      title,
      description,
      priority,
      dueDate,
      todoChecklist,
      userTasks
    );

    console.log("🧠 Schedule Prompt Sent to Gemini:\n", prompt);

    const model = ai.getGenerativeModel({ model: "gemini-1.5-pro" });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text().trim();

    console.log("📩 Gemini Schedule Response:\n", text);

    // Parse the schedule response
    const parseScheduleResponse = (text) => {
      const lines = text.split('\n');
      const schedule = [];
      let currentDay = null;
      let estimatedTotalHours = 0;
      let recommendedStartDate = null;
      let scheduleReasoning = "";

      for (const line of lines) {
        const trimmedLine = line.trim();

        // Parse estimated total hours
        if (trimmedLine.startsWith('Estimated Total Hours:')) {
          estimatedTotalHours = parseFloat(trimmedLine.split(':')[1]?.trim()) || 0;
        }

        // Parse recommended start date
        if (trimmedLine.startsWith('Recommended Start Date:')) {
          recommendedStartDate = trimmedLine.split(':')[1]?.trim();
        }

        // Parse schedule reasoning
        if (trimmedLine.startsWith('Schedule Reasoning:')) {
          scheduleReasoning = trimmedLine.split(':')[1]?.trim();
        }

        // Parse daily schedule
        if (trimmedLine.startsWith('Day ')) {
          const dayMatch = trimmedLine.match(/Day (\d+) \(([^)]+)\):/);
          if (dayMatch) {
            currentDay = {
              day: parseInt(dayMatch[1]),
              date: dayMatch[2],
              tasks: [],
              totalHours: 0
            };
            schedule.push(currentDay);
          }
        } else if (trimmedLine.startsWith('- ') && currentDay) {
          // Parse task items
          const taskMatch = trimmedLine.match(/- (.+?) \((\d+(?:\.\d+)?)\s*hours?\)/);
          if (taskMatch) {
            const taskItem = {
              task: taskMatch[1],
              hours: parseFloat(taskMatch[2])
            };
            currentDay.tasks.push(taskItem);
            currentDay.totalHours += taskItem.hours;
          }
        }
      }

      return {
        schedule,
        estimatedTotalHours,
        recommendedStartDate,
        scheduleReasoning: scheduleReasoning || "AI-generated schedule based on task complexity and deadline"
      };
    };

    const parsedSchedule = parseScheduleResponse(text);

    // Return structured response
    res.status(200).json({
      success: true,
      schedule: parsedSchedule.schedule,
      estimatedTotalHours: parsedSchedule.estimatedTotalHours,
      recommendedStartDate: parsedSchedule.recommendedStartDate,
      scheduleReasoning: parsedSchedule.scheduleReasoning,
      rawResponse: text // For debugging
    });

  } catch (error) {
    console.error("❌ AI Schedule Generation Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to generate AI schedule",
      error: error.message,
    });
  }
};



 export {
  generatePrioritization,
  generatePrioritizationExplanation,
  generateSchedule,
};
