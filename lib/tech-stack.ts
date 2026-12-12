export const TECH_STACK_CATEGORIES = [
  {
    key: "languages",
    title: "Languages",
  },
  {
    key: "frontend",
    title: "Frontend",
  },
  {
    key: "mobile",
    title: "Mobile",
  },
  {
    key: "backend",
    title: "Backend & Databases",
  },
  {
    key: "devOps",
    title: "DevOps & Tools",
  },
  {
    key: "aiTools",
    title: "AI Tools",
  },
  {
    key: "gameDevelopment",
    title: "Game Development",
  },
] as const;

export type StackCategory = (typeof TECH_STACK_CATEGORIES)[number]["key"];
