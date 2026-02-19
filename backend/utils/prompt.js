export const generatePrioritizationPrompt = (
  title,
  description,
  priority,
  dueDate,
  assignedTo,
  attachments,
  todoChecklist
) => `
You are an AI assistant trained to provide intelligent task prioritization analysis. Your goal is to:

1. **Analyze the user's chosen priority** (${priority}) and determine if it aligns with objective factors
2. **Recommend an AI-suggested priority** based on urgency, complexity, and workload
3. **Provide priority reconciliation** - explain any differences and suggest the optimal approach
4. **Suggest specific start dates** with reasoning
5. **Calculate estimated work duration** based on checklist complexity

---

**Task Details:**
- **Title:** ${title}
- **Description:** ${description}
- **User's Priority:** ${priority}
- **Due Date:** ${dueDate}
- **Assigned To:** ${assignedTo?.join(", ") || "None"}
- **Attachments Count:** ${attachments?.length || 0}
- **Checklist Items (${todoChecklist?.length || 0} total):**
${todoChecklist?.map((item, index) => `  ${index + 1}. ${item.text} [${item.completed ? "Completed" : "Pending"}]`).join("\n") || "  None"}

---

**Analysis Framework:**
- **Urgency:** Days until due date
- **Complexity:** Number and nature of checklist items
- **Workload:** Estimated hours needed
- **Collaboration:** Number of people involved

**Respond in this exact format:**

AI Priority: <High/Medium/Low>
User Priority: ${priority}
Priority Match: <ALIGNED/CONFLICT>
Recommended Priority: <High/Medium/Low>
Priority Reasoning: <Brief explanation of why this priority is optimal>

Estimated Duration: <X hours/days>
Suggested Start Date(s): <one or more specific dates before ${dueDate}, in DD/MM/YYYY format>
Start Date Reasoning: <Why these dates are optimal>

Workload Breakdown: <Brief analysis of task complexity>
Risk Assessment: <Potential challenges or delays>
`;






export const generatePrioritizationExplanationPrompt = (
  title,
  description,
  priority,
  dueDate,
  assignedTo,
  attachments,
  todoChecklist
) => `
You are an AI assistant designed to justify task prioritization decisions. Given the task details below, explain clearly **why a specific priority level (High / Medium / Low)** is appropriate. Consider due date urgency, task complexity, number of checklist items, and team involvement.

---

**Task Details:**

- **Title:** ${title}
- **Description:** ${description}
- **Current Priority:** ${priority}
- **Due Date:** ${dueDate}
- **Assigned To:** ${assignedTo?.join(", ") || "None"}
- **Attachments Count:** ${attachments?.length || 0}
- **Checklist Items:**
${todoChecklist?.map((item, index) => `  ${index + 1}. ${item.text} [${item.completed ? "Completed" : "Pending"}]`).join("\n") || "  None"}

---

Explain the reasoning for setting this task's priority level. The explanation should be 3–5 sentences long and based on actual task factors.
`;

export const generateSchedulePrompt = (
  title,
  description,
  priority,
  dueDate,
  todoChecklist,
  userTasks = []
) => {
  const today = new Date();
  const deadline = new Date(dueDate);
  const daysUntilDeadline = Math.ceil((deadline - today) / (1000 * 60 * 60 * 24));

  const existingTasksInfo = userTasks?.length > 0
    ? userTasks.map(task => `- ${task.title} (Due: ${new Date(task.dueDate).toLocaleDateString()}, Priority: ${task.priority})`).join('\n')
    : "No existing tasks";

  return `
You are an AI assistant specialized in creating intelligent work schedules. Your goal is to generate a day-by-day schedule that helps users complete their task before the deadline while considering their existing workload.

---

**Task to Schedule:**
- **Title:** ${title}
- **Description:** ${description}
- **Priority:** ${priority}
- **Due Date:** ${dueDate} (${daysUntilDeadline} days from today)
- **Today's Date:** ${today.toLocaleDateString()}

**Checklist Items (${todoChecklist?.length || 0} total):**
${todoChecklist?.map((item, index) => `  ${index + 1}. ${item.text} [${item.completed ? "Completed" : "Pending"}]`).join("\n") || "  None"}

**User's Existing Tasks:**
${existingTasksInfo}

---

**Scheduling Guidelines:**
1. **Work backwards from the deadline** to determine optimal start date
2. **Break down the task** into manageable daily chunks (1-3 hours per day max)
3. **Consider task complexity** - more complex items need more time
4. **Leave buffer time** - don't schedule right up to the deadline
5. **Avoid conflicts** with existing high-priority tasks
6. **Suggest realistic daily work sessions** (30 minutes to 3 hours)

**Respond in this exact format:**

Estimated Total Hours: <X hours>
Recommended Start Date: <DD/MM/YYYY>
Schedule Reasoning: <Brief explanation of the scheduling approach>

Day 1 (DD/MM/YYYY):
- <Specific task/checklist item> (<X hours>)
- <Another task if applicable> (<X hours>)

Day 2 (DD/MM/YYYY):
- <Specific task/checklist item> (<X hours>)
- <Another task if applicable> (<X hours>)

[Continue for each day until completion]

**Important Notes:**
- Each day should have 1-3 hours of work maximum
- Include specific checklist items in daily tasks
- Leave 1-2 days buffer before the deadline
- Consider ${priority} priority level in time allocation
- If no checklist items exist, break down the main task logically
`;
};


