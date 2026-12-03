import { z } from "zod";

export const profileSchema = z.object({
  name: z.string().min(1).max(80),
  ageRange: z.enum(["Under 16", "16–18", "19–22", "23+"]),
  education: z.enum([
    "Class 10",
    "Intermediate",
    "Diploma",
    "Undergraduate",
    "Graduate",
  ]),
  institution: z.string().max(200),
  stream: z.string().max(120),
  subjects: z.array(z.string().max(80)).max(20),
  interests: z.array(z.string().max(80)).max(20),
  skills: z.array(z.string().max(80)).max(40),
  preferredAreas: z.array(z.string().max(80)).max(20),
  shortGoal: z.string().max(600),
  longGoal: z.string().max(600),
  learningStyle: z.enum([
    "Hands-on projects",
    "Video tutorials",
    "Reading & documentation",
    "Mixed learning",
  ]),
});
export const milestoneSchema = z.object({
  id: z.string().max(80),
  title: z.string().max(200),
  description: z.string().max(2000),
  skills: z.array(z.string().max(100)).max(20),
  resourceIds: z.array(z.string()).max(10),
  duration: z.string().max(100),
  completed: z.boolean(),
});
export const projectSchema = z.object({
  id: z.string().max(80),
  title: z.string().max(180),
  difficulty: z.enum(["Beginner", "Intermediate", "Advanced"]),
  skills: z.array(z.string().max(100)).max(20),
  description: z.string().max(2000),
  outcome: z.string().max(1000),
  steps: z.array(z.string().max(600)).min(1).max(12),
  status: z.enum(["Not started", "In progress", "Completed"]),
});
export const taskSchema = z.object({
  id: z.string(),
  day: z.string().max(30),
  title: z.string().max(300),
  duration: z.string().max(60),
  completed: z.boolean(),
});
export const weeklyPlanSchema = z.object({
  goals: z.array(z.string().max(500)).length(3),
  skills: z.array(z.string().max(100)).max(12),
  resourceIds: z.array(z.string()).max(8),
  activity: z.string().max(1200),
  milestone: z.string().max(500),
  motivation: z.string().max(600),
});
export const careerSchema = z.object({
  title: z.string().max(120),
  reason: z.string().max(1200),
  education: z.string().max(1200),
  skills: z.array(z.string()).max(15),
  opportunities: z.string().max(1000),
  growth: z.string().max(1000),
  alternatives: z.array(z.string()).max(8),
});
export const learningSchema = z.object({
  skillGaps: z.array(z.string()).max(15),
  recommendations: z
    .array(z.object({ resourceId: z.string(), reason: z.string().max(500) }))
    .max(10),
  dailyTasks: z.array(taskSchema).min(1).max(7),
});
export const stateSchema = z.object({
  profile: profileSchema,
  career: z.string().max(120),
  milestones: z.array(milestoneSchema).max(30),
  tasks: z.array(taskSchema).max(30),
  completedSkills: z.array(z.string().max(100)).max(100),
  projects: z.array(projectSchema).max(30),
  weeklyPlan: weeklyPlanSchema.nullable(),
  assessment: z.array(z.string().max(500)).max(12),
  recommendations: z.array(careerSchema).max(8),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(12000),
      })
    )
    .max(80),
  savedResources: z.array(z.string()).max(50),
  activity: z
    .array(z.object({ date: z.string(), count: z.number().int().min(0) }))
    .max(100),
});
export const aiActionSchema = z.enum([
  "career",
  "interest",
  "roadmap",
  "skills",
  "learning",
  "weekly",
  "chat",
  "practice",
  "explain",
  "projects",
]);
export const aiResultSchema = z.object({
  summary: z.string().max(12000),
  careers: z.array(careerSchema).max(6).optional(),
  milestones: z.array(milestoneSchema).max(20).optional(),
  weeklyPlan: weeklyPlanSchema.optional(),
  learning: learningSchema.optional(),
  projects: z.array(projectSchema).max(10).optional(),
  answer: z.string().max(12000).optional(),
  skillGaps: z.array(z.string()).max(20).optional(),
});
export type Profile = z.infer<typeof profileSchema>;
export type Milestone = z.infer<typeof milestoneSchema>;
export type Project = z.infer<typeof projectSchema>;
export type WeeklyPlan = z.infer<typeof weeklyPlanSchema>;
export type CareerState = z.infer<typeof stateSchema>;
export type AIAction = z.infer<typeof aiActionSchema>;
export type AIResult = z.infer<typeof aiResultSchema>;

export const resources = [
  {
    id: "python",
    title: "The Python Tutorial",
    provider: "Python Software Foundation",
    type: "Documentation",
    level: "Beginner",
    skills: ["Python", "Programming"],
    duration: "Self-paced",
    url: "https://docs.python.org/3/tutorial/",
    description:
      "Build on basic programming knowledge with Python syntax, data structures and functions.",
    color: "blue",
  },
  {
    id: "mdn",
    title: "Learn Web Development",
    provider: "MDN Web Docs",
    type: "Course",
    level: "Beginner",
    skills: ["HTML", "CSS", "JavaScript"],
    duration: "Self-paced",
    url: "https://developer.mozilla.org/en-US/docs/Learn_web_development",
    description:
      "A structured path from your first webpage to comfortable front-end development.",
    color: "orange",
  },
  {
    id: "fcc",
    title: "Build your coding foundations",
    provider: "freeCodeCamp",
    type: "Interactive course",
    level: "Beginner",
    skills: ["Programming", "JavaScript", "Python"],
    duration: "Self-paced",
    url: "https://www.freecodecamp.org/learn/",
    description:
      "Free interactive certifications, coding exercises and hands-on projects.",
    color: "green",
  },
  {
    id: "mdn-core",
    title: "Core web development modules",
    provider: "MDN Web Docs",
    type: "Documentation",
    level: "Intermediate",
    skills: ["HTML", "CSS", "JavaScript"],
    duration: "Self-paced",
    url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core",
    description:
      "Build deeper skills in accessible HTML, layout and dynamic interfaces.",
    color: "purple",
  },
  {
    id: "python-modules",
    title: "Modules and Python packages",
    provider: "Python Software Foundation",
    type: "Documentation",
    level: "Intermediate",
    skills: ["Python", "Code organisation"],
    duration: "Self-paced",
    url: "https://docs.python.org/3/tutorial/modules.html",
    description:
      "Learn to organise reusable Python code into modules and packages.",
    color: "blue",
  },
  {
    id: "mdn-extensions",
    title: "Extend your front-end skills",
    provider: "MDN Web Docs",
    type: "Documentation",
    level: "Advanced",
    skills: ["JavaScript", "Web APIs"],
    duration: "Self-paced",
    url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions",
    description:
      "Explore extension modules after completing the core curriculum.",
    color: "purple",
  },
  {
    id: "fcc-youtube",
    title: "Programming video tutorials",
    provider: "freeCodeCamp · YouTube",
    type: "Video tutorials",
    level: "Beginner",
    skills: ["Python", "JavaScript", "Programming"],
    duration: "Self-paced",
    url: "https://www.youtube.com/@freecodecamp",
    description:
      "Explore free programming courses and Python, JavaScript, HTML and CSS tutorial playlists on the official channel.",
    color: "purple",
  },
];
export const resourceById = (id: string) => resources.find(r => r.id === id);
export const ART_URL =
  "/manus-storage/public/async-images/FzFO8Wr4krWdodqDAxMYLu/image-1.webp";

const milestone = (
  id: string,
  title: string,
  description: string,
  skills: string[],
  resourceIds: string[],
  duration: string,
  completed = false
): Milestone => ({
  id,
  title,
  description,
  skills,
  resourceIds,
  duration,
  completed,
});
export function createDemoState(): CareerState {
  return {
    profile: {
      name: "Ananya",
      ageRange: "16–18",
      education: "Intermediate",
      institution: "",
      stream: "MPC",
      subjects: ["Mathematics", "Computer Science"],
      interests: ["Technology", "Problem-solving"],
      skills: ["Basic C Programming"],
      preferredAreas: ["Technology"],
      shortGoal: "Build my first working project",
      longGoal: "Become a Software Developer",
      learningStyle: "Hands-on projects",
    },
    career: "Software Developer",
    milestones: [
      milestone(
        "m1",
        "Explore the world of programming",
        "Understand what software developers do and try a few small programs.",
        ["Problem-solving"],
        ["fcc"],
        "1 week",
        true
      ),
      milestone(
        "m2",
        "Build your programming foundation",
        "Practise variables, conditions and loops with your basic C knowledge.",
        ["Basic C Programming"],
        ["fcc"],
        "2 weeks",
        true
      ),
      milestone(
        "m3",
        "Learn Python fundamentals",
        "Transfer your C foundation to Python. Practise functions, lists and small programs.",
        ["Python", "Functions"],
        ["python", "fcc"],
        "2–3 weeks"
      ),
      milestone(
        "m4",
        "Think in data structures",
        "Explore arrays, lists, stacks and basic algorithms through small exercises.",
        ["Data structures", "Algorithms"],
        ["python"],
        "3 weeks"
      ),
      milestone(
        "m5",
        "Create for the web",
        "Learn HTML, CSS and JavaScript, then build an accessible responsive page.",
        ["HTML", "CSS", "JavaScript"],
        ["mdn"],
        "4 weeks"
      ),
      milestone(
        "m6",
        "Build practical projects",
        "Apply your skills to a calculator and a personal portfolio.",
        ["Project development"],
        ["fcc", "mdn"],
        "3 weeks"
      ),
      milestone(
        "m7",
        "Share a portfolio",
        "Document your projects, use version control and share your work.",
        ["Git", "Documentation"],
        ["mdn-core"],
        "1–2 weeks"
      ),
      milestone(
        "m8",
        "Collaborate and explore hackathons",
        "Work on a small team challenge; check eligibility and time commitments first.",
        ["Teamwork"],
        ["fcc"],
        "2 weeks"
      ),
      milestone(
        "m9",
        "Prepare your resume and internships",
        "Write evidence-based project descriptions and explore age-appropriate internships.",
        ["Communication", "Resume writing"],
        ["fcc"],
        "2 weeks"
      ),
      milestone(
        "m10",
        "Practise interviews and reflect",
        "Explain your projects, review fundamentals and adjust your next learning goal.",
        ["Interview preparation"],
        ["fcc"],
        "2–3 weeks"
      ),
    ],
    tasks: [
      {
        id: "t1",
        day: "Monday",
        title: "Review variables and loops in C",
        duration: "25 min",
        completed: true,
      },
      {
        id: "t2",
        day: "Tuesday",
        title: "Set up Python and run your first program",
        duration: "30 min",
        completed: true,
      },
      {
        id: "t3",
        day: "Wednesday",
        title: "Explore Python variables and data types",
        duration: "30 min",
        completed: false,
      },
      {
        id: "t4",
        day: "Thursday",
        title: "Practise conditions and loops",
        duration: "30 min",
        completed: false,
      },
      {
        id: "t5",
        day: "Friday",
        title: "Write your first reusable function",
        duration: "35 min",
        completed: false,
      },
      {
        id: "t6",
        day: "Saturday",
        title: "Build a simple number guessing game",
        duration: "45 min",
        completed: false,
      },
      {
        id: "t7",
        day: "Sunday",
        title: "Reflect, review and plan your next step",
        duration: "20 min",
        completed: false,
      },
    ],
    completedSkills: ["Basic C Programming"],
    projects: [
      {
        id: "p1",
        title: "Number Guessing Game",
        difficulty: "Beginner",
        skills: ["Python", "Loops", "Conditions"],
        description:
          "Turn the fundamentals into a playful command-line game that gives hints until the number is guessed.",
        outcome:
          "A playable program with input validation, helpful hints and a score counter.",
        steps: [
          "Create a Python file and generate a random number.",
          "Ask for user input and validate that it is a number.",
          "Compare each guess and display higher or lower hints.",
          "Track attempts and add a replay option.",
          "Test edge cases and document what you learned.",
        ],
        status: "Not started",
      },
      {
        id: "p2",
        title: "Personal Portfolio",
        difficulty: "Beginner",
        skills: ["HTML", "CSS", "JavaScript"],
        description:
          "Tell your story with a responsive portfolio that presents your skills, projects and learning journey.",
        outcome:
          "A responsive, accessible personal website with at least three project cards.",
        steps: [
          "Sketch the about, projects and contact sections.",
          "Write semantic HTML and accessible navigation.",
          "Style mobile-first layouts with CSS.",
          "Add a project filter using JavaScript.",
          "Review keyboard access and publish when ready.",
        ],
        status: "Not started",
      },
      {
        id: "p3",
        title: "Study Planner",
        difficulty: "Intermediate",
        skills: ["JavaScript", "Local storage", "CSS"],
        description:
          "Help students organise their week with a task manager that keeps progress after refreshing.",
        outcome:
          "A task planner with add, edit, complete and persistent storage.",
        steps: [
          "Design a task data model.",
          "Build an accessible task entry form.",
          "Render and filter tasks.",
          "Save and restore tasks in local storage.",
          "Test empty input and persistence.",
        ],
        status: "Not started",
      },
      {
        id: "p4",
        title: "Student Records Manager",
        difficulty: "Intermediate",
        skills: ["Python", "Data structures"],
        description:
          "Practise data organisation using synthetic student records, without collecting real personal data.",
        outcome:
          "A CLI app with create, read, update and delete operations using sample data.",
        steps: [
          "Define a synthetic record structure.",
          "Create menu-based navigation.",
          "Implement record operations.",
          "Validate input and save to a JSON file.",
          "Write tests and a README.",
        ],
        status: "Not started",
      },
    ],
    weeklyPlan: null,
    assessment: [],
    recommendations: [],
    messages: [],
    savedResources: [],
    activity: [],
  };
}
export function createEmptyState(name = "Student"): CareerState {
  return {
    ...createDemoState(),
    profile: {
      name,
      ageRange: "16–18",
      education: "Intermediate",
      institution: "",
      stream: "",
      subjects: [],
      interests: [],
      skills: [],
      preferredAreas: [],
      shortGoal: "",
      longGoal: "",
      learningStyle: "Mixed learning",
    },
    career: "",
    milestones: [],
    tasks: [],
    completedSkills: [],
    projects: [],
    weeklyPlan: null,
  };
}
export const assessmentQuestions = [
  {
    question: "Which subjects spark your curiosity?",
    options: [
      "Mathematics & computers",
      "Art & design",
      "Biology & science",
      "Languages & social studies",
    ],
  },
  {
    question: "What would you enjoy doing on a free afternoon?",
    options: [
      "Building or fixing something",
      "Creating a story or design",
      "Helping and listening to people",
      "Organising a team activity",
    ],
  },
  {
    question: "How do you approach a difficult problem?",
    options: [
      "Break it into logical steps",
      "Try imaginative approaches",
      "Discuss it with others",
      "Research and compare evidence",
    ],
  },
  {
    question: "How do you like to express your creativity?",
    options: [
      "Designing a digital experience",
      "Drawing, writing or making media",
      "Inventing practical solutions",
      "I prefer a clear structure",
    ],
  },
  {
    question: "What excites you most about technology?",
    options: [
      "Understanding how software works",
      "Designing products people enjoy",
      "Using data to answer questions",
      "Applying technology to help people",
    ],
  },
  {
    question: "How do you feel about communicating ideas?",
    options: [
      "I enjoy presenting and explaining",
      "I prefer writing or visual storytelling",
      "I like one-to-one conversations",
      "I prefer working quietly first",
    ],
  },
  {
    question: "Which role do you naturally take in a group?",
    options: [
      "Coordinate and lead",
      "Research and analyse",
      "Create and build",
      "Support and connect people",
    ],
  },
  {
    question: "Which challenge sounds most rewarding?",
    options: [
      "Finding patterns in data",
      "Making an app work",
      "Creating an original design",
      "Explaining a complex idea clearly",
    ],
  },
];
