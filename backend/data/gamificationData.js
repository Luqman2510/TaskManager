// backend/data/gamificationData.js
export const badges = [
  {
    id: 1,
    name: "First Friend",
    description: "Add your first friend",
    rarity: "common",
    image: "bee.png"
  },
  {
    id: 2,
    name: "Profile Pioneer",
    description: "Complete your profile setup",
    rarity: "common",
    image: "squirrel.png"
  },
  {
    id: 3,
    name: "Task Initiate",
    description: "Create your first task",
    rarity: "common",
    image: "dog.png"
  },

  // Task Management
  {
    id: 4,
    name: "Swift Finisher",
    description: "Complete a task within 1 hour",
    rarity: "uncommon",
    image: "horse.png"
  },
  {
    id: 5,
    name: "Detail Detective",
    description: "Add details to 10+ tasks",
    rarity: "uncommon",
    image: "mouse.png"
  },
  {
    id: 6,
    name: "Priority Master",
    description: "Correctly prioritize 20 tasks",
    rarity: "rare",
    image: "eagle.png"
  },

  // Social & Collaboration
  {
    id: 7,
    name: "Connection Creator",
    description: "Add 10 friends",
    rarity: "uncommon",
    image: "dolphin.png"
  },
  {
    id: 8,
    name: "Team Harmonizer",
    description: "Complete 5 shared tasks",
    rarity: "rare",
    image: "buffalo.png"
  },
  {
    id: 9,
    name: "Social Catalyst",
    description: "Have 50+ active friends",
    rarity: "epic",
    image: "butterfly.png"
  },

  // Consistency & Habits
  {
    id: 10,
    name: "Daily Dedicated",
    description: "Complete tasks for 7 consecutive days",
    rarity: "rare",
    image: "rabbit.png"
  },
  {
    id: 11,
    name: "Weekly Warrior",
    description: "Complete all weekly tasks 4 weeks straight",
    rarity: "epic",
    image: "wolf.png"
  },
  {
    id: 12,
    name: "Habit Hero",
    description: "Maintain a 30-day task streak",
    rarity: "legendary",
    image: "bear.jpg"
  },

  // Productivity & Efficiency
  {
    id: 13,
    name: "Focus Champion",
    description: "Complete 5+ tasks in one focused session",
    rarity: "uncommon",
    image: "fox.jpg"
  },
  {
    id: 14,
    name: "Efficiency Expert",
    description: "Complete tasks before deadline 10 times",
    rarity: "rare",
    image: "beaver.jpg"
  },
  {
    id: 15,
    name: "Productivity Powerhouse",
    description: "Maintain 80%+ completion rate for a month",
    rarity: "epic",
    image: "ant.jpg"
  },

  // Project Management
  {
    id: 16,
    name: "Project Pioneer",
    description: "Complete your first multi-task project",
    rarity: "uncommon",
    image: "hedgehog.jpg"
  },
  {
    id: 17,
    name: "Milestone Achiever",
    description: "Reach 5 project milestones",
    rarity: "rare",
    image: "deer.png"
  },
  {
    id: 18,
    name: "Grand Architect",
    description: "Complete 3 complex projects",
    rarity: "epic",
    image: "spider2.png"
  },

  // Learning & Growth
  {
    id: 19,
    name: "Feature Explorer",
    description: "Use 5 different app features",
    rarity: "common",
    image: "otter.png"
  },
  {
    id: 20,
    name: "Skill Sharpener",
    description: "Complete 10 learning-related tasks",
    rarity: "uncommon",
    image: "owl.jpg"
  },
  {
    id: 21,
    name: "Knowledge Guardian",
    description: "Complete 50 educational tasks",
    rarity: "legendary",
    image: "dragon.png"
  },

  // Special Achievements
  {
    id: 22,
    name: "Night Owl",
    description: "Complete tasks after midnight",
    rarity: "rare",
    image: "owl2.png"
  },
  {
    id: 23,
    name: "Early Riser",
    description: "Complete tasks before 6 AM",
    rarity: "rare",
    image: "chicken.png"
  },
  {
    id: 24,
    name: "Balance Keeper",
    description: "Maintain equal work/personal tasks for a week",
    rarity: "epic",
    image: "duck.png"
  },

  // Mastery & Leadership
  {
    id: 25,
    name: "Task Titan",
    description: "Complete 500+ tasks",
    rarity: "legendary",
    image: "elephant.png"
  },
  {
    id: 26,
    name: "Mentor Guide",
    description: "Help 5 friends with tasks",
    rarity: "epic",
    image: "dolphin.png"
  },
  {
    id: 27,
    name: "Visionary Planner",
    description: "Plan tasks 3 months ahead",
    rarity: "legendary",
    image: "eagle2.jpg"
  },

  // Customization & Creativity
  {
    id: 28,
    name: "Personalization Pro",
    description: "Customize 10+ task categories",
    rarity: "uncommon",
    image: "peacock.png"
  },
  {
    id: 29,
    name: "Creative Organizer",
    description: "Create custom workflows for 5 projects",
    rarity: "rare",
    image: "chameleon.jpg"
  },
  {
    id: 30,
    name: "System Architect",
    description: "Develop a complete productivity system",
    rarity: "legendary",
    image: "spider.png"
  }
];

export const missions = [
  // Onboarding (Very Easy - First Steps)
  {
    id: 1,
    title: "Complete Profile",
    description: "Fill out your profile details and add a photo",
    points: 10,
    badgeName: "Profile Pioneer"
  },
  {
    id: 2,
    title: "First Task Creation",
    description: "Create your very first task",
    points: 15,
    badgeName: "Task Initiate"
  },
  {
    id: 3,
    title: "Make a Friend",
    description: "Add your first friend to your network",
    points: 20,
    badgeName: "First Friend"
  },

  // Basic Task Management (Easy)
  {
    id: 4,
    title: "Task Completer",
    description: "Complete your first task",
    points: 25,
    badgeName: "Swift Finisher"
  },
  {
    id: 5,
    title: "Detail Oriented",
    description: "Add descriptions to 3 tasks",
    points: 30,
    badgeName: "Detail Detective"
  },
  {
    id: 6,
    title: "Priority Setter",
    description: "Create 5 high priority tasks",
    points: 35,
    badgeName: "Priority Master"
  },

  // Social & Collaboration (Easy)
  {
    id: 7,
    title: "Social Starter",
    description: "Add 3 friends to your network",
    points: 40,
    badgeName: "Connection Creator"
  },
  {
    id: 8,
    title: "Task Achiever",
    description: "Complete 5 tasks total",
    points: 45,
    badgeName: "Team Harmonizer"
  },
  {
    id: 9,
    title: "Network Builder",
    description: "Build a network of 10 friends",
    points: 80,
    badgeName: "Social Catalyst"
  },

  // Consistency (Moderate)
  {
    id: 10,
    title: "3-Day Streak",
    description: "Complete tasks for 3 consecutive days",
    points: 50,
    badgeName: "Daily Dedicated"
  },
  {
    id: 11,
    title: "Task Veteran",
    description: "Complete 10 tasks total",
    points: 60,
    badgeName: "Weekly Warrior"
  },
  {
    id: 12,
    title: "Week Warrior",
    description: "Maintain a 7-day task completion streak",
    points: 100,
    badgeName: "Habit Hero"
  },

  // Efficiency (Easy-Moderate)
  {
    id: 13,
    title: "Getting Started",
    description: "Complete 3 tasks in total",
    points: 35,
    badgeName: "Focus Champion"
  },
  {
    id: 14,
    title: "Early Bird",
    description: "Complete 3 tasks before their deadlines",
    points: 55,
    badgeName: "Efficiency Expert"
  },
  {
    id: 15,
    title: "Productivity Pro",
    description: "Complete 15 tasks total",
    points: 75,
    badgeName: "Productivity Powerhouse"
  },

  // Project Management (Moderate)
  {
    id: 16,
    title: "Detail Master",
    description: "Create 5 tasks with detailed descriptions",
    points: 65,
    badgeName: "Project Pioneer"
  },
  {
    id: 17,
    title: "Task Champion",
    description: "Complete 20 tasks total",
    points: 85,
    badgeName: "Milestone Achiever"
  },
  {
    id: 18,
    title: "Productivity Expert",
    description: "Complete 50 tasks total",
    points: 120,
    badgeName: "Grand Architect"
  },

  // Learning & Exploration (Easy)
  {
    id: 19,
    title: "Task Creator",
    description: "Create 5 tasks in total",
    points: 30,
    badgeName: "Feature Explorer"
  },
  {
    id: 20,
    title: "Consistent User",
    description: "Complete 8 tasks total",
    points: 50,
    badgeName: "Skill Sharpener"
  },
  {
    id: 21,
    title: "Dedicated User",
    description: "Complete 25 tasks total",
    points: 90,
    badgeName: "Knowledge Guardian"
  },

  // Special Achievements (Easy)
  {
    id: 22,
    title: "Task Starter",
    description: "Complete 2 tasks (anytime)",
    points: 25,
    badgeName: "Night Owl"
  },
  {
    id: 23,
    title: "Early Adopter",
    description: "Complete 2 tasks (anytime)",
    points: 25,
    badgeName: "Early Riser"
  },
  {
    id: 24,
    title: "Streak Builder",
    description: "Maintain a 5-day completion streak",
    points: 70,
    badgeName: "Balance Keeper"
  },

  // Mastery (Hard but Achievable)
  {
    id: 25,
    title: "Task Master",
    description: "Complete 100 total tasks",
    points: 200,
    badgeName: "Task Titan"
  },
  {
    id: 26,
    title: "Social Connector",
    description: "Add 5 friends to your network",
    points: 80,
    badgeName: "Mentor Guide"
  },
  {
    id: 27,
    title: "Planning Pro",
    description: "Create 30 tasks total",
    points: 150,
    badgeName: "Visionary Planner"
  },

  // Advanced Usage (Moderate)
  {
    id: 28,
    title: "Organization Expert",
    description: "Create 5 detailed tasks",
    points: 60,
    badgeName: "Personalization Pro"
  },
  {
    id: 29,
    title: "Workflow Master",
    description: "Complete 12 tasks total",
    points: 75,
    badgeName: "Creative Organizer"
  },
  {
    id: 30,
    title: "System Builder",
    description: "Complete 30 tasks total",
    points: 150,
    badgeName: "System Architect"
  }
];
