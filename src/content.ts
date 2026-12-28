/**
 * All copy and links live here. Everything marked PLACEHOLDER should be
 * replaced with your own details before publishing.
 */
import project1 from "./assets/project-1.webp";
import project2 from "./assets/project-2.webp";
import project3 from "./assets/project-3.webp";
import project4 from "./assets/project-4.webp";
import project5 from "./assets/project-5.webp";
import macroA from "./assets/macro-a.webp";
import macroB from "./assets/macro-b.webp";

export const PROFILE = {
  /** PLACEHOLDER name, shown in the hero and footer */
  nameLines: ["Alex", "Rivera"],
  fullName: "Alex Rivera",
  initials: "AR",
  heroWord: "PORTFOLIO",
  roleLines: ["Software Engineer", "& AI Builder"],
  intro: "Hello, I'm",
  bio: [
    "I build fast, well tested software",
    "and AI features people actually use.",
    "Small teams, sharp details, shipped.",
  ],
  /** PLACEHOLDER location and availability */
  location: "Berlin, Germany",
  status: "Open to internships and freelance",
  email: "hello@alexrivera.dev",
  benefit: ["Stay curious.", "Stay building."],
};

export const STATS = [
  { value: "40", label: "Unit tests shipped" },
  { value: "02", label: "Apps shipped" },
  { value: "'26", label: "Team lead" },
];

/** PLACEHOLDER social links */
export const LINKS = {
  github: "https://github.com/your-handle",
  linkedin: "https://www.linkedin.com/in/your-handle",
  social: "https://x.com/your-handle",
};

export const NAV = [
  { label: "About", id: "about" },
  { label: "Stack", id: "stack" },
  { label: "Work", id: "work" },
  { label: "Contact", id: "contact" },
];

export const FOCUS = [
  {
    icon: "code",
    title: "Full stack engineering",
    text: "React, TypeScript and Node, from first commit to production.",
  },
  {
    icon: "spark",
    title: "AI product building",
    text: "Retrieval, evaluation and small models turned into calm interfaces.",
  },
  {
    icon: "check",
    title: "Quality by default",
    text: "Tests, types and CI so every release feels pleasantly boring.",
  },
];

/** u and v are fractions of the portrait image (from left, from top) */
export const FEATURES = [
  {
    title: "Curious mind",
    text: "Systems thinking and research habits, from papers to working prototypes.",
    u: 0.4,
    v: 0.145,
    side: "left" as const,
    yaw: 21,
    pitch: 8,
  },
  {
    title: "Eye for detail",
    text: "Pixel level craft in React, motion and accessible interfaces.",
    u: 0.572,
    v: 0.352,
    side: "right" as const,
    yaw: -22,
    pitch: 0,
  },
  {
    title: "Clear voice",
    text: "Docs, demos and commits that teammates genuinely enjoy reading.",
    u: 0.47,
    v: 0.52,
    side: "left" as const,
    yaw: 17,
    pitch: -6,
  },
  {
    title: "Solid foundations",
    text: "Typed APIs, tested modules and a CI pipeline that stays green.",
    u: 0.775,
    v: 0.725,
    side: "right" as const,
    yaw: -26,
    pitch: 4,
  },
];

export const MACROS = [
  { src: macroA, caption: "01 / Detail, eyes" },
  { src: macroB, caption: "02 / Detail, the craft" },
];

export interface Project {
  title: string;
  category: string;
  year: string;
  role: string;
  blurb: string;
  description: string;
  stack: string[];
  image: string;
  live: string;
  repo: string;
}

/** PLACEHOLDER projects, replace with your own work */
export const PROJECTS: Project[] = [
  {
    title: "Meridian",
    category: "AI product",
    year: "2026",
    role: "Lead engineer",
    blurb: "A research copilot that cites every claim it makes.",
    description:
      "Retrieval powered assistant for analysts. Every answer links back to the exact paragraph it came from, with an evaluation harness that scores faithfulness on each release.",
    stack: ["TypeScript", "Python", "pgvector", "React"],
    image: project1,
    live: "https://example.com/meridian",
    repo: "https://github.com/your-handle/meridian",
  },
  {
    title: "Pulse Board",
    category: "Dashboard",
    year: "2025",
    role: "Frontend lead",
    blurb: "Realtime operations view designed for glanceable calm.",
    description:
      "A live operations dashboard for a logistics team. Streaming updates, quiet colour rules and keyboard first navigation so dispatchers can read it in a second.",
    stack: ["React", "WebSockets", "D3", "Node"],
    image: project2,
    live: "https://example.com/pulse-board",
    repo: "https://github.com/your-handle/pulse-board",
  },
  {
    title: "Fieldnote",
    category: "Mobile app",
    year: "2025",
    role: "Solo developer",
    blurb: "Offline first notes with on device summaries.",
    description:
      "A notes app that never needs a connection. Sync is conflict free, and summaries are generated on the device so private notes stay private.",
    stack: ["React Native", "SQLite", "Core ML"],
    image: project3,
    live: "https://example.com/fieldnote",
    repo: "https://github.com/your-handle/fieldnote",
  },
  {
    title: "Lumen UI",
    category: "Design system",
    year: "2025",
    role: "Design engineer",
    blurb: "Tokens first components shared by three products.",
    description:
      "An accessible component library with tokens, docs and visual regression tests. Every primitive ships with unit tests and keyboard behaviour covered.",
    stack: ["React", "Radix", "Storybook", "Vitest"],
    image: project4,
    live: "https://example.com/lumen-ui",
    repo: "https://github.com/your-handle/lumen-ui",
  },
  {
    title: "Atlas CLI",
    category: "Developer tool",
    year: "2024",
    role: "Creator",
    blurb: "Turns a spec into a tested API in a single command.",
    description:
      "A scaffolding tool that reads an API spec and generates typed routes, clients and a starter test suite, then runs the tests before it says done.",
    stack: ["Node", "TypeScript", "Vitest"],
    image: project5,
    live: "https://example.com/atlas-cli",
    repo: "https://github.com/your-handle/atlas-cli",
  },
];
