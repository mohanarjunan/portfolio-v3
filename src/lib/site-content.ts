import { z } from "zod";

import { ACCENTS } from "./portfolio-content";

const req = (max: number) =>
  z
    .string()
    .trim()
    .min(1, "This can't be empty")
    .max(max, `Keep it under ${max} characters`);
const opt = (max: number) => z.string().trim().max(max, `Keep it under ${max} characters`);
const accent = z.enum(ACCENTS);
const tags = z.array(req(40)).max(40, "Keep it to 40 items");
// Links end up in href, so only web addresses and paths on this site are allowed.
const link = opt(300).refine((value) => value === "" || /^(https:\/\/|http:\/\/|\/(?!\/))/.test(value), {
  message: "Start the link with https:// or /",
});
const email = opt(200).refine((value) => value === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), {
  message: "Enter a valid email address",
});
const dateOrEmpty = z
  .string()
  .refine((value) => value === "" || /^\d{4}-\d{2}-\d{2}$/.test(value), { message: "Pick a date" });

const project = z.object({
  name: req(80),
  category: opt(60),
  accent,
  description: opt(300),
  detail: opt(400),
  stack: tags,
});
const projectList = z.object({ items: z.array(project).max(20, "Keep it to 20 projects") });

export const SECTION_SCHEMAS = {
  seo: z.object({ title: req(70), description: req(200) }),
  header: z.object({
    brandPrimary: req(30),
    brandSecondary: opt(30),
    navExperience: req(30),
    navRecognition: req(30),
    navWork: req(30),
    navStack: req(30),
    ctaLabel: req(30),
  }),
  hero: z.object({
    eyebrow: opt(80),
    headline: req(120),
    name: opt(80),
    intro: req(600),
    primaryCta: req(40),
    resumeLabel: req(40),
    location: opt(80),
    careerStartDate: dateOrEmpty,
    experienceSuffix: opt(60),
    pillLabel: opt(60),
  }),
  flow: z.object({
    title: opt(60),
    badge: opt(40),
    nodes: z
      .array(z.object({ label: req(60), detail: opt(60), accent }))
      .max(8, "Keep it to 8 steps"),
    footerLeft: opt(20),
    footerMiddle: opt(20),
    footerRight: opt(20),
  }),
  expertise: z.object({
    items: z
      .array(z.object({ title: req(60), text: req(400), accent }))
      .max(6, "Keep it to 6 items"),
  }),
  headings: z.object({
    experienceLabel: opt(30),
    experienceTitle: req(80),
    experienceSubtitle: opt(200),
    recognitionLabel: opt(30),
    recognitionTitle: req(80),
    recognitionSubtitle: opt(200),
    projectsLabel: opt(30),
    projectsTitle: req(80),
    projectsSubtitle: opt(200),
    academicLabel: opt(30),
    academicTitle: req(80),
    academicSubtitle: opt(200),
    stackLabel: opt(30),
    stackTitle: req(80),
    stackSubtitle: opt(200),
  }),
  projects: projectList,
  academic: projectList,
  skills: z.object({
    groups: z
      .array(z.object({ label: req(60), accent, items: tags }))
      .max(8, "Keep it to 8 groups"),
  }),
  education: z.object({
    institution: opt(120),
    items: z.array(z.object({ period: req(40), degree: req(120) })).max(6, "Keep it to 6 entries"),
  }),
  contact: z.object({
    label: opt(30),
    heading: req(120),
    text: opt(400),
    resumeLabel: req(30),
    resumeUrl: link,
    emailLabel: req(30),
    email,
    linkedinUrl: link,
    githubUrl: link,
    location: opt(120),
  }),
  footer: z.object({ left: opt(120), right: opt(120) }),
} as const;

export type SectionKey = keyof typeof SECTION_SCHEMAS;
export type SiteContent = { [K in SectionKey]: z.infer<(typeof SECTION_SCHEMAS)[K]> };

export const SECTION_KEYS = Object.keys(SECTION_SCHEMAS) as [SectionKey, ...SectionKey[]];

/** The portfolio's original copy; a section the owner has saved replaces its entry here. */
export const DEFAULT_SITE_CONTENT: SiteContent = {
  seo: {
    title: "Mohan Arjunan — Backend Software Developer",
    description:
      "Portfolio of Mohan Arjunan, a Java and Spring Boot backend developer building fintech market-data services and Murex integrations.",
  },
  header: {
    brandPrimary: "mohan",
    brandSecondary: ".arjunan",
    navExperience: "Experience",
    navRecognition: "Recognition",
    navWork: "Work",
    navStack: "Stack",
    ctaLabel: "Get in touch",
  },
  hero: {
    eyebrow: "Backend Software Developer",
    headline: "Building the systems behind real-time finance.",
    name: "Mohan Arjunan",
    intro:
      "I'm Mohan Arjunan, Backend software developer with 2.8+ years of experience in fintech and capital markets technology. Currently building TreSureX, a market-data and service layer integrating with Murex, and a former DevOps engineer.",
    primaryCta: "Explore my work",
    resumeLabel: "Résumé",
    location: "Nagercoil, Tamil Nadu",
    careerStartDate: "2023-12-04",
    experienceSuffix: "years in fintech",
    pillLabel: "Tech Trailblazer 2026",
  },
  flow: {
    title: "TreSureX · service flow",
    badge: "LIVE SYSTEMS",
    nodes: [
      { label: "Murex / MXOpenConnect", detail: "Market data source", accent: "accent" },
      { label: "Kafka + Apache Camel", detail: "Event routing", accent: "sky" },
      { label: "Spring Boot", detail: "Backend Framework", accent: "accent" },
      { label: "Redis cache", detail: "Low-latency access", accent: "amber" },
      { label: "REST + SSE", detail: "Downstream delivery", accent: "accent" },
    ],
    footerLeft: "INGEST",
    footerMiddle: "TRANSFORM",
    footerRight: "DISTRIBUTE",
  },
  expertise: {
    items: [
      {
        title: "Backend systems",
        accent: "sky",
        text: "Building reliable Java services with Spring Boot — from REST APIs and microservices to event-driven pipelines with Kafka, real-time data streams via SSE, and high-speed caching with Redis.",
      },
      {
        title: "Production delivery",
        accent: "amber",
        text: "Owning the full deployment lifecycle — CI/CD pipelines, containerization, Linux server management, monitoring and observability, network/firewall configuration, and production incident response.",
      },
      {
        title: "Full-Stack Versatility",
        accent: "accent",
        text: "Comfortable across the stack when needed — JavaScript/TypeScript development with Angular, React, and Node.js (NestJS/Express), plus hands-on database administration with MySQL and PostgreSQL.",
      },
    ],
  },
  headings: {
    experienceLabel: "Experience",
    experienceTitle: "Experience",
    experienceSubtitle: "From infrastructure ownership to real-time backend engineering.",
    recognitionLabel: "Recognition",
    recognitionTitle: "Recognition",
    recognitionSubtitle: "Acknowledged for impact, ownership, and engineering excellence.",
    projectsLabel: "Projects",
    projectsTitle: "Projects",
    projectsSubtitle: "Production systems across market data, banking, and environment automation.",
    academicLabel: "Academic",
    academicTitle: "Academic / Freelance Projects",
    academicSubtitle: "Projects build during my academic periods",
    stackLabel: "Stack",
    stackTitle: "Technical stack",
    stackSubtitle: "A broad toolkit, centered on dependable backend delivery.",
  },
  projects: {
    items: [
      {
        name: "TreSureX",
        category: "Current · Backend",
        accent: "accent",
        description:
          "A modern service layer powered by Murex, delivering real-time treasury and market data to downstream systems.",
        detail:
          "Built Murex REST and MXOpenConnect integrations, market-data APIs, SSE extraction and feeder flows, and application notifications.",
        stack: ["Java", "Spring Boot", "Murex", "MxOpenConnect", "Apache Camel", "XSLT", "Murex", "Kafka", "Redis", "SSE", "PostgreSQL"],
      },
      {
        name: "CLOS - Corporate Loan Origination Solution",
        category: "DevOps · Banking",
        accent: "sky",
        description: "A corporate loan origination solution for banks to manage company loan details.",
        detail:
          "Established SIT and UAT environments with Docker, created Jenkins delivery pipelines, and supported MySQL administration.",
        stack: ["Docker", "Jenkins", "MySQL", "DBA", "Shell Script", "SIT / UAT"],
      },
      {
        name: "DMS - Deal Management System",
        category: "DevOps · Capital markets",
        accent: "amber",
        description:
          "The next generation of CLOS, extended with bond handling for capital-markets workflows.",
        detail:
          "Set up containerized SIT and UAT environments, automated delivery through Jenkins, and handled database operations.",
        stack: ["Docker", "Jenkins", "MySQL", "Bonds", "DBA"],
      },
      {
        name: "Multiplex",
        category: "Automation · Murex",
        accent: "accent",
        description:
          "An automation system for creating, maintaining, and operating Murex environments.",
        detail:
          "Automated environment creation, backups, database and app-tree migrations, monitoring, and Vault integration with Jenkins.",
        stack: ["Jenkins", "Docker", "Murex Env. Support", "Oracle", "DBA", "HashiCorp Vault", "Automation"],
      },
    ],
  },
  academic: {
    items: [
      {
        name: "Event Management Portal",
        category: "Final-year · Academic",
        accent: "accent",
        description:
          "Final-year academic project; integrated event scheduling, registration, and feedback into a college portal.",
        detail: "Built using MEAN Stack and Bootstrap.",
        stack: ["Node.js", "MongoDb", "Angular", "Express.js", "SSE", "Tailwind", "Sass"],
      },
      {
        name: "Online On-Duty Form",
        category: "Academic",
        accent: "sky",
        description: "Web application for students to apply for on-duty leave online",
        detail: "Built using React, PHP, MySQL, and Bootstrap.",
        stack: ["React", "PHP", "MySQL", "Bootstrap", "JQuery"],
      },
      {
        name: "Freelance",
        category: "Freelance · WIX",
        accent: "amber",
        description:
          "Delivered small business/organization websites for clients, including church and NGO sites.",
        detail: "Built using Wix and PHP/MySQL stacks.",
        stack: ["WIX", "MySQL", "PHP", "MongoDB", "Supabase"],
      },
    ],
  },
  skills: {
    groups: [
      {
        label: "Backend engineering",
        accent: "accent",
        items: ["Java", "Spring Boot", "Spring Web / WebClient", "JPA / Hibernate", "REST APIs", "Microservices", "Multithreading", "Node.js", "Nest.js", "Express.js"],
      },
      {
        label: "Data & messaging",
        accent: "sky",
        items: ["PostgreSQL", "MongoDB", "MySQL", "Redis", "RedisTimeSeries", "Apache Kafka", "Apache Camel", "SSE"],
      },
      {
        label: "Delivery & infrastructure",
        accent: "amber",
        items: ["Docker", "Jenkins", "Linux", "Nginx", "Grafana", "Azure", "Palo Alto Firewall", "DNS / DHCP"],
      },
    ],
  },
  education: {
    institution: "Ayya Nadar Janaki Ammal College",
    items: [
      { period: "2022 — 2024", degree: "Master of Computer Applications" },
      { period: "2019 — 2022", degree: "Bachelor of Computer Applications" },
    ],
  },
  contact: {
    label: "Contact",
    heading: "Let's build reliable systems together.",
    text: "Open to backend engineering opportunities where Java, distributed systems, and financial technology meet.",
    resumeLabel: "Résumé",
    resumeUrl: "/mohan-arjunan-resume.pdf",
    emailLabel: "Email me",
    email: "itsmohanarjunan@gmail.com",
    linkedinUrl: "https://www.linkedin.com/in/mohanarjunan",
    githubUrl: "https://github.com/mohanarjunan",
    location: "Nagercoil, Tamil Nadu, India",
  },
  footer: {
    left: "Mohan Arjunan · Backend Software Developer",
    right: "Java · Spring Boot · Murex · Kafka",
  },
};

function pick<K extends SectionKey>(key: K, saved: Map<string, unknown>): SiteContent[K] {
  if (!saved.has(key)) return DEFAULT_SITE_CONTENT[key];
  const parsed = SECTION_SCHEMAS[key].safeParse(saved.get(key));
  return parsed.success ? (parsed.data as SiteContent[K]) : DEFAULT_SITE_CONTENT[key];
}

/** Saved sections win; a section that is missing or no longer valid falls back to the original copy. */
export function resolveSiteContent(rows: { key: string; content: unknown }[]): SiteContent {
  const saved = new Map(rows.map((row) => [row.key, row.content]));
  return {
    seo: pick("seo", saved),
    header: pick("header", saved),
    hero: pick("hero", saved),
    flow: pick("flow", saved),
    expertise: pick("expertise", saved),
    headings: pick("headings", saved),
    projects: pick("projects", saved),
    academic: pick("academic", saved),
    skills: pick("skills", saved),
    education: pick("education", saved),
    contact: pick("contact", saved),
    footer: pick("footer", saved),
  };
}

/** Whole years and tenths since the career began, rounded up: 3.1 for three years and three weeks. */
export function yearsOfExperience(careerStartDate: string, now: Date): number | null {
  const start = new Date(careerStartDate).getTime();
  if (!careerStartDate || Number.isNaN(start)) return null;
  const years = (now.getTime() - start) / (1000 * 60 * 60 * 24 * 365.25);
  return years > 0 ? Math.ceil(years * 10) / 10 : null;
}

/** Every message keyed by its path, such as "items.0.name". */
export function pathErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.map(String).join(".");
    if (!(key in out)) out[key] = issue.message;
  }
  return out;
}
