export const profile = {
  name: "Amudhan",
  fullName: "Amudhan Rajan",
  role: "Software Engineer",
  roleSecondary: "Creative Developer",
  location: "India",
  email: "airajan1982@gmail.com",
  tagline:
    "I build software with the same care most people reserve for craft — systems that are precise, interfaces that feel considered, and details that hold up under scrutiny.",
  summary:
    "Engineer working across full-stack product systems and interactive front-end experiences. Interested in the space where rigorous engineering meets deliberate, tactile design — where performance budgets and pixel decisions carry equal weight.",
};

export const chapters = [
  { id: "identity", index: "01", label: "Identity" },
  { id: "work", index: "02", label: "Work" },
  { id: "experiments", index: "03", label: "Experiments" },
  { id: "skills", index: "04", label: "Skills" },
  { id: "about", index: "05", label: "About" },
  { id: "contact", index: "06", label: "Contact" },
] as const;

export type ChapterId = (typeof chapters)[number]["id"];

export type Project = {
  id: string;
  index: string;
  title: string;
  category: string;
  year: string;
  description: string;
  stack: string[];
  color: string;
  role: string;
  outcome: string;
  href?: string;
};

export const projects: Project[] = [
  {
    id: "01",
    index: "P01",
    title: "MERIDIAN",
    category: "Platform Engineering",
    year: "2024",
    description:
      "A distributed data platform rebuilt from the ground up — event-driven ingestion, real-time aggregation, and a control surface for operators to reason about system state at a glance.",
    stack: ["TypeScript", "Node.js", "PostgreSQL", "Kafka", "React"],
    color: "#b9ff3f",
    role: "Lead Engineer",
    outcome: "Cut incident response time by 64% and throughput scaled 12x without added infra cost.",
  },
  {
    id: "02",
    index: "P02",
    title: "CADENCE",
    category: "Product Engineering",
    year: "2023",
    description:
      "A scheduling and workflow product for distributed teams, designed for speed under load — sub-100ms interactions across a dense, data-heavy interface.",
    stack: ["Next.js", "tRPC", "Postgres", "Redis"],
    color: "#4d7cff",
    role: "Full-Stack Engineer",
    outcome: "Shipped from zero to 40k weekly active users across three release cycles.",
  },
  {
    id: "03",
    index: "P03",
    title: "FIELDGLASS",
    category: "Interactive / WebGL",
    year: "2025",
    description:
      "An experimental visualization engine for exploring high-dimensional data as a navigable three-dimensional field — shader-driven, GPU-instanced, built for exploration rather than reporting.",
    stack: ["Three.js", "GLSL", "React Three Fiber", "WebGL2"],
    color: "#ff5a36",
    role: "Creative Engineer",
    outcome: "Prototype adopted internally as the reference for a new class of data tooling.",
  },
];

export type Experiment = {
  id: string;
  title: string;
  tag: string;
  note: string;
};

export const experiments: Experiment[] = [
  { id: "e01", title: "Noise Fields", tag: "GLSL", note: "Domain-warped simplex noise studies for ambient backgrounds." },
  { id: "e02", title: "Type in Depth", tag: "R3F", note: "3D typography with per-glyph physics on scroll release." },
  { id: "e03", title: "Signal Trace", tag: "Canvas2D", note: "Procedural line-tracing visualizer driven by cursor velocity." },
  { id: "e04", title: "Particle Ledger", tag: "Compute", note: "GPGPU particle system with attractor-based flocking." },
  { id: "e05", title: "Glass Refraction", tag: "GLSL", note: "Screen-space refraction shader for UI panels." },
  { id: "e06", title: "Terrain Echo", tag: "R3F", note: "Procedurally displaced terrain reacting to ambient audio." },
];

export type SkillNode = {
  id: string;
  label: string;
  group: "language" | "frontend" | "backend" | "infra" | "creative";
};

export const skillNodes: SkillNode[] = [
  { id: "ts", label: "TypeScript", group: "language" },
  { id: "js", label: "JavaScript", group: "language" },
  { id: "py", label: "Python", group: "language" },
  { id: "go", label: "Go", group: "language" },
  { id: "react", label: "React", group: "frontend" },
  { id: "next", label: "Next.js", group: "frontend" },
  { id: "three", label: "Three.js", group: "creative" },
  { id: "r3f", label: "React Three Fiber", group: "creative" },
  { id: "glsl", label: "GLSL", group: "creative" },
  { id: "gsap", label: "GSAP", group: "creative" },
  { id: "node", label: "Node.js", group: "backend" },
  { id: "postgres", label: "PostgreSQL", group: "backend" },
  { id: "redis", label: "Redis", group: "backend" },
  { id: "kafka", label: "Kafka", group: "backend" },
  { id: "aws", label: "AWS", group: "infra" },
  { id: "docker", label: "Docker", group: "infra" },
  { id: "k8s", label: "Kubernetes", group: "infra" },
  { id: "graphql", label: "GraphQL", group: "backend" },
];

export const links = {
  email: "airajan1982@gmail.com",
  github: "https://github.com",
  linkedin: "https://linkedin.com",
};
