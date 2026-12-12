export const TECH_STACK_CATEGORIES = [
  {
    key: "languages",
    title: "Languages",
    defaultItems: ["JavaScript", "TypeScript", "Python"],
  },
  {
    key: "frontend",
    title: "Frontend",
    defaultItems: ["Next.js", "Vite", "HTML", "CSS", "Tailwind CSS", "Bootstrap", "ShadcnUI"],
  },
  {
    key: "mobile",
    title: "Mobile",
    defaultItems: ["React Native", "Flutter"],
  },
  {
    key: "backend",
    title: "Backend & Databases",
    defaultItems: ["Node.js", "Convex", "Prisma", "PostgreSQL", "MySQL", "MongoDB"],
  },
  {
    key: "devOps",
    title: "DevOps & Tools",
    defaultItems: ["Git", "GitHub", "Docker", "Vercel", "npm", "VS Code", "Figma"],
  },
  {
    key: "aiTools",
    title: "AI Tools",
    defaultItems: ["Copilot", "Claude"],
  },
  {
    key: "gameDevelopment",
    title: "Game Development",
    defaultItems: ["Unity"],
  },
] as const;

export type StackCategory = (typeof TECH_STACK_CATEGORIES)[number]["key"];
