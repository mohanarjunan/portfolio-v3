import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowUpRight,
  Award,
  BriefcaseBusiness,
  Download,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Trophy,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mohan Arjunan — Backend Software Developer" },
      {
        name: "description",
        content:
          "Portfolio of Mohan Arjunan, a Java and Spring Boot backend developer building fintech market-data services and Murex integrations.",
      },
      { property: "og:title", content: "Mohan Arjunan — Backend Software Developer" },
      {
        property: "og:description",
        content:
          "Java, Spring Boot, Kafka, Redis, Murex integration, and production-minded backend engineering.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Portfolio,
});

const projects = [
  {
    name: "TreSureX",
    category: "Current · Backend",
    accent: "text-accent",
    description:
      "A modern service layer powered by Murex, delivering real-time treasury and market data to downstream systems.",
    detail:
      "Built Murex REST and MXOpenConnect integrations, market-data APIs, SSE extraction and feeder flows, and application notifications.",
    stack: ["Java", "Spring Boot", "Murex", "MxOpenConnect", "Apache Camel", "XSLT", "Murex", "Kafka", "Redis", "SSE", "PostgreSQL"],
  },
  {
    name: "CLOS - Corporate Loan Origination Solution",
    category: "DevOps · Banking",
    accent: "text-sky",
    description: "A corporate loan origination solution for banks to manage company loan details.",
    detail:
      "Established SIT and UAT environments with Docker, created Jenkins delivery pipelines, and supported MySQL administration.",
    stack: ["Docker", "Jenkins", "MySQL", "DBA", "Shell Script", "SIT / UAT"],
  },
  {
    name: "DMS - Deal Management System",
    category: "DevOps · Capital markets",
    accent: "text-amber",
    description:
      "The next generation of CLOS, extended with bond handling for capital-markets workflows.",
    detail:
      "Set up containerized SIT and UAT environments, automated delivery through Jenkins, and handled database operations.",
    stack: ["Docker", "Jenkins", "MySQL", "Bonds", "DBA"],
  },
  {
    name: "Multiplex",
    category: "Automation · Murex",
    accent: "text-accent",
    description:
      "An automation system for creating, maintaining, and operating Murex environments.",
    detail:
      "Automated environment creation, backups, database and app-tree migrations, monitoring, and Vault integration with Jenkins.",
    stack: ["Jenkins", "Docker", "Murex Env. Support", "Oracle", "DBA", "HashiCorp Vault", "Automation"],
  },
];

const academicProjects = [
  {
    name: "Event Management Portal",
    category: "Final-year · Academic",
    accent: "text-accent",
    description:
      "Final-year academic project; integrated event scheduling, registration, and feedback into a college portal.",
    detail:
      "Built using MEAN Stack and Bootstrap.",
    stack: ["Node.js", "MongoDb", "Angular", "Express.js", "SSE", "Tailwind", "Sass"],
  },
  {
    name: "Online On-Duty Form",
    category: "Academic",
    accent: "text-sky",
    description: "Web application for students to apply for on-duty leave online",
    detail:
      "Built using React, PHP, MySQL, and Bootstrap.",
    stack: ["React", "PHP", "MySQL", "Bootstrap", "JQuery"],
  },
  {
    name: "Freelance",
    category: "Freelance · WIX",
    accent: "text-amber",
    description:
      "Delivered small business/organization websites for clients, including church and NGO sites.",
    detail:
      "Built using Wix and PHP/MySQL stacks.",
    stack: ["WIX", "MySQL", "PHP", "MongoDB", "Supabase"],
  }
];

const hackathons = [
  { year: "2023", period: "MCA", degree: "MCA", accent: "text-sky" },
  { year: "2022", period: "BCA", degree: "BCA", accent: "text-accent" },
];

const skillGroups = [
  {
    label: "Backend engineering",
    tone: "text-accent",
    items: [
      "Java",
      "Spring Boot",
      "Spring Web / WebClient",
      "JPA / Hibernate",
      "REST APIs",
      "Microservices",
      "Multithreading",
      "Node.js",
      "Nest.js",
      "Express.js",
    ],
  },
  {
    label: "Data & messaging",
    tone: "text-sky",
    items: [
      "PostgreSQL",
      "MongoDB",
      "MySQL",
      "Redis",
      "RedisTimeSeries",
      "Apache Kafka",
      "Apache Camel",
      "SSE",
    ],
  },
  {
    label: "Delivery & infrastructure",
    tone: "text-amber",
    items: [
      "Docker",
      "Jenkins",
      "Linux",
      "Nginx",
      "Grafana",
      "Azure",
      "Palo Alto Firewall",
      "DNS / DHCP",
    ],
  },
];

const startDate = new Date("2023-12-04").getTime();
const today = new Date().getTime();

const years = (today - startDate) / (1000 * 60 * 60 * 24 * 365.25);
const experience = Math.ceil(years * 10) / 10;



function Portfolio() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground selection:bg-accent/30">
      <div className="ambient-light" aria-hidden="true" />

      <header className="sticky top-0 z-50 border-b border-border/70 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-6">
          <a href="#top" className="font-mono text-sm font-medium" aria-label="Back to top">
            <span className="text-accent">mohan</span>
            <span className="text-muted-foreground">.arjunan</span>
          </a>
          <nav
            className="hidden items-center gap-7 text-sm text-muted-foreground md:flex"
            aria-label="Main navigation"
          >
            <a className="transition-colors hover:text-foreground" href="#experience">
              Experience
            </a>
            <a className="transition-colors hover:text-foreground" href="#recognition">
              Recognition
            </a>
            <a className="transition-colors hover:text-foreground" href="#work">
              Work
            </a>
            <a className="transition-colors hover:text-foreground" href="#stack">
              Stack
            </a>
          </nav>
          <a className="action-primary" href="#contact">
            Get in touch <ArrowDown size={14} />
          </a>
        </div>
      </header>

      <main id="top" className="relative mx-auto max-w-6xl px-5 sm:px-6">
        <section className="grid min-h-[calc(100svh-4rem)] grid-cols-1 content-center gap-12 py-16 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-7">
            <div className="reveal d1 flex items-center gap-3 font-mono text-xs uppercase text-accent">
              <span className="status-dot" aria-hidden="true" />
              Backend Software Developer
            </div>
            <h1 className="reveal d2 mt-5 max-w-3xl font-display text-5xl font-semibold leading-none sm:text-6xl lg:text-7xl">
              Building the systems behind real-time finance.
            </h1>
            <p className="reveal d3 mt-7 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              I'm <strong className="font-medium text-foreground">Mohan Arjunan</strong>, Backend
              software developer with 2.8+ years of experience in fintech and capital markets
              technology. Currently building TreSureX, a market-data and service layer integrating
              with Murex, and a former DevOps engineer.
            </p>
            <div className="reveal d4 mt-9 flex flex-wrap gap-3">
              <a className="action-primary" href="#work">
                Explore my work <ArrowDown size={15} />
              </a>
              <a
                className="action-secondary"
                href={"/mohan-arjunan-resume.pdf"}
                download="Mohan_Arjunan_Resume.pdf"
              >
                Résumé <Download size={15} />
              </a>
            </div>
            <div className="reveal d4 mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 font-mono text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <MapPin size={14} className="text-sky" />
                Nagercoil, Tamil Nadu
              </span>
              <span className="inline-flex items-center gap-2">
                <BriefcaseBusiness size={14} className="text-amber" />
                {experience}+ years in fintech
              </span>
              <a href="#recognition" className="award-pill">
                <Award size={14} aria-hidden="true" />
                Tech Trailblazer 2026
              </a>
            </div>
          </div>

          <div className="reveal d3 lg:col-span-5 lg:self-center">
            <div className="system-panel">
              <div className="flex items-center justify-between border-b border-border/70 pb-4">
                <p className="font-mono text-[11px] uppercase text-muted-foreground">
                  TreSureX · service flow
                </p>
                <span className="font-mono text-[10px] text-accent">LIVE SYSTEMS</span>
              </div>
              <div className="mt-6">
                <FlowNode
                  color="bg-accent"
                  label="Murex / MXOpenConnect"
                  detail="Market data source"
                />
                <FlowConnector />
                <FlowNode color="bg-sky" label="Kafka + Apache Camel" detail="Event routing" />
                <FlowConnector />
                <FlowNode color="bg-accent" label="Spring Boot" detail="Backend Framework" />
                <FlowConnector />
                <FlowNode color="bg-amber" label="Redis cache" detail="Low-latency access" />
                <FlowConnector />
                <FlowNode color="bg-accent" label="REST + SSE" detail="Downstream delivery" />
              </div>
              <div className="flow-line mt-7" />
              <div className="mt-4 flex justify-between font-mono text-[10px] text-muted-foreground">
                <span>INGEST</span>
                <span>TRANSFORM</span>
                <span>DISTRIBUTE</span>
              </div>
            </div>
          </div>
        </section>

        <section aria-label="Expertise summary" className="border-t border-border/70 py-14">
          <div className="grid gap-9 md:grid-cols-3">
            <Expertise number="01" tone="text-sky" title="Backend systems">
              Building reliable Java services with Spring Boot — from REST APIs and microservices to event-driven pipelines with Kafka, real-time data streams via SSE, and high-speed caching with Redis.
            </Expertise>
            <Expertise number="02" tone="text-amber" title="Production delivery">
              Owning the full deployment lifecycle — CI/CD pipelines, containerization, Linux server management, monitoring and observability, network/firewall configuration, and production incident response.
            </Expertise>
            <Expertise number="03" tone="text-accent" title="Full-Stack Versatility">
              Comfortable across the stack when needed — JavaScript/TypeScript development with Angular, React, and Node.js (NestJS/Express), plus hands-on database administration with MySQL and PostgreSQL.
            </Expertise>
          </div>
        </section>

        <section id="experience" className="scroll-mt-20 border-t border-border/70 py-16">
          <SectionHeading
            code="01"
            codeTitle="Experience"
            title="Experience"
            subtitle="From infrastructure ownership to real-time backend engineering."
          />
          <div className="mt-10 border-l border-border pl-5 sm:pl-8">
            <ExperienceRow
              date="DEC 2024 — PRESENT"
              title="Associate Software Developer — Backend (Java)"
              company="FinSurge Pvt. Ltd. · Nagercoil"
              tone="bg-accent"
            >
              Develop and maintain TreSureX services for real-time treasury and market data. Build
              Spring Boot APIs, Redis caching, SSE delivery, Kafka pipelines, and Apache Camel
              routes connecting Murex with downstream systems. Support production troubleshooting
              and performance tuning.
            </ExperienceRow>
            <ExperienceRow
              date="DEC 2023 — DEC 2024"
              title="DevOps Engineer"
              company="FinSurge Pvt. Ltd. · Nagercoil"
              tone="bg-amber"
            >
              Built Jenkins delivery pipelines and Docker environments; managed Linux, Nginx,
              Grafana, MySQL, DNS and DHCP; integrated Taiga with GitLab and LDAP; deployed GLPI;
              and managed Palo Alto firewall policies.
            </ExperienceRow>
          </div>
        </section>

        <section id="recognition" className="scroll-mt-20 border-t border-border/70 py-16">
          <SectionHeading
            code="02"
            codeTitle="Recognition"
            title="Recognition"
            subtitle="Acknowledged for impact, ownership, and engineering excellence."
          />
          <article className="award-panel mt-10">
            <div className="award-medal" aria-hidden="true">
              <Award size={30} strokeWidth={1.5} />
            </div>
            <div className="min-w-0">
              <p className="font-mono text-[11px] uppercase text-amber">
                Best Performer Award · FinSurge
              </p>
              <h3 className="mt-3 font-display text-3xl font-semibold leading-tight sm:text-4xl">
                Tech Trailblazer <span className="text-amber">2026</span>
              </h3>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground">
                Recognized by FinSurge as the Tech Trailblazer of the year — the company's best
                performer award for 2026.
              </p>
            </div>
            <div className="award-date">
              <p className="font-mono text-[10px] uppercase text-muted-foreground">Awarded</p>
              <p className="mt-2 font-display text-2xl font-medium">19 Dec</p>
              <p className="font-mono text-xs text-muted-foreground">2026</p>
            </div>
          </article>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            {hackathons.map((win) => (
              <article className="project-card" key={win.year}>
                <div className="flex items-start justify-between gap-5">
                  <div className="min-w-0">
                    <p className={`font-mono text-[11px] uppercase ${win.accent}`}>
                      {win.year} · {win.period} · 1st place
                    </p>
                    <h3 className="mt-3 font-display text-2xl font-medium">
                      Hackathon Winner
                    </h3>
                  </div>
                  <Trophy size={22} strokeWidth={1.5} className={`shrink-0 ${win.accent}`} aria-hidden="true" />
                </div>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                  Took 1st place at a hackathon held at Ayya Nadar Janaki Ammal College during my{" "}
                  {win.degree}.
                </p>
              </article>
            ))}
          </div>
        </section>

        <section id="work" className="scroll-mt-20 border-t border-border/70 py-16">
          <SectionHeading
            code="03"
            codeTitle="Projects"
            title="Projects"
            subtitle="Production systems across market data, banking, and environment automation."
          />
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {projects.map((project, index) => (
              <article className="project-card" key={project.name}>
                <div className="flex items-start justify-between gap-5">
                  <div>
                    <p className={`font-mono text-[11px] uppercase ${project.accent}`}>
                      {String(index + 1).padStart(2, "0")} · {project.category}
                    </p>
                    <h3 className="mt-3 font-display text-2xl font-medium">{project.name}</h3>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-foreground">
                  {project.description}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {project.detail}
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {project.stack.map((item) => (
                    <span className="tech-chip" key={item}>
                      {item}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="work" className="scroll-mt-20 border-t border-border/70 py-16">
          <SectionHeading
            code="04"
            codeTitle="Academic"
            title="Academic / Freelance Projects"
            subtitle="Projects build during my academic periods"
          />
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {academicProjects.map((project, index) => (
              <article className="project-card" key={project.name}>
                <div className="flex items-start justify-between gap-5">
                  <div>
                    <p className={`font-mono text-[11px] uppercase ${project.accent}`}>
                      {String(index + 1).padStart(2, "0")} · {project.category}
                    </p>
                    <h3 className="mt-3 font-display text-2xl font-medium">{project.name}</h3>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-foreground">
                  {project.description}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {project.detail}
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {project.stack.map((item) => (
                    <span className="tech-chip" key={item}>
                      {item}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="stack" className="scroll-mt-20 border-t border-border/70 py-16">
          <SectionHeading
            code="05"
            codeTitle="Stack"
            title="Technical stack"
            subtitle="A broad toolkit, centered on dependable backend delivery."
          />
          <div className="mt-10 grid gap-10 lg:grid-cols-12">
            <div className="space-y-8 lg:col-span-8">
              {skillGroups.map((group) => (
                <div key={group.label}>
                  <p className={`font-mono text-[11px] uppercase ${group.tone}`}>{group.label}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {group.items.map((item) => (
                      <span className="skill-chip" key={item}>
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <aside className="border-t border-border pt-7 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-9 lg:pt-0">
              <div className="flex items-center gap-2 text-muted-foreground">
                <GraduationCap size={17} />
                <span className="font-mono text-[11px] uppercase">Education</span>
              </div>
              <div className="mt-6 space-y-7">
                <Education date="2022 — 2024" degree="Master of Computer Applications" />
                <Education date="2019 — 2022" degree="Bachelor of Computer Applications" />
              </div>
              <p className="mt-7 text-sm leading-relaxed text-muted-foreground">
                Ayya Nadar Janaki Ammal College
              </p>
            </aside>
          </div>
        </section>

        <section id="contact" className="scroll-mt-20 border-t border-border/70 py-16 sm:py-20">
          <div className="contact-panel">
            <div>
              <p className="font-mono text-xs uppercase text-accent">06 · Contact</p>
              <h2 className="mt-4 max-w-2xl font-display text-3xl font-semibold leading-tight sm:text-5xl">
                Let's build reliable systems together.
              </h2>
              <p className="mt-5 max-w-xl text-muted-foreground">
                Open to backend engineering opportunities where Java, distributed systems, and
                financial technology meet.
              </p>
            </div>
            <div className="mt-9 flex flex-wrap gap-3">
              <a
                className="action-primary"
                href={"/mohan-arjunan-resume.pdf"}
                target="_blank"
                rel="noreferrer"
              >
                <Download size={16} />
                Résumé
              </a>
              <a className="action-primary" href="mailto:itsmohanarjunan@gmail.com">
                <Mail size={16} />
                Email me
              </a>
              <a
                className="action-secondary"
                href="https://www.linkedin.com/in/mohanarjunan"
                target="_blank"
                rel="noreferrer"
              >
                <Linkedin size={16} />
                LinkedIn
              </a>
              <a
                className="action-secondary"
                href="https://github.com/mohanarjunan"
                target="_blank"
                rel="noreferrer"
              >
                <Github size={16} />
                GitHub
              </a>
            </div>
            <p className="mt-7 inline-flex items-center gap-2 font-mono text-xs text-muted-foreground">
              <MapPin size={14} />
              Nagercoil, Tamil Nadu, India
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/70">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-7 font-mono text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>Mohan Arjunan · Backend Software Developer</p>
          <p>Java · Spring Boot · Murex · Kafka</p>
        </div>
      </footer>
    </div>
  );
}

function FlowNode({ color, label, detail }: { color: string; label: string; detail: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className={`size-2 shrink-0 rounded-full ${color}`} />
      <div className="flex min-w-0 flex-1 items-baseline justify-between gap-4">
        <span className="font-mono text-sm">{label}</span>
        <span className="hidden text-xs text-muted-foreground sm:block">{detail}</span>
      </div>
    </div>
  );
}

function FlowConnector() {
  return <div className="ml-[3px] h-7 w-px bg-border" aria-hidden="true" />;
}

function Expertise({
  number,
  tone,
  title,
  children,
}: {
  number: string;
  tone: string;
  title: string;
  children: string;
}) {
  return (
    <article>
      <p className={`font-mono text-[11px] uppercase ${tone}`}>
        {number} — {title}
      </p>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{children}</p>
    </article>
  );
}

function SectionHeading({
  code,
  title,
  subtitle,
  codeTitle
}: {
  code?: string;
  title: string;
  subtitle: string;
  codeTitle?: string;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
      <div>
        { code && <p className="font-mono text-[11px] uppercase text-accent">{code} / {codeTitle}</p>}
        <h2 className="mt-2 font-display text-3xl font-semibold">{title}</h2>
      </div>
      <p className="max-w-md text-sm leading-relaxed text-muted-foreground sm:text-right">
        {subtitle}
      </p>
    </div>
  );
}

function ExperienceRow({
  date,
  title,
  company,
  tone,
  children,
}: {
  date: string;
  title: string;
  company: string;
  tone: string;
  children: string;
}) {
  return (
    <article className="relative grid gap-4 pb-12 last:pb-0 md:grid-cols-12">
      <span
        className={`absolute -left-[1.55rem] top-1.5 size-2 rounded-full ring-4 ring-background sm:-left-[2.3rem] ${tone}`}
      />
      <p className="font-mono text-xs text-muted-foreground md:col-span-3">{date}</p>
      <div className="md:col-span-9">
        <h3 className="font-display text-xl font-medium">{title}</h3>
        <p className="mt-1 text-sm text-accent">{company}</p>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">{children}</p>
      </div>
    </article>
  );
}

function Education({ date, degree }: { date: string; degree: string }) {
  return (
    <div className="border-l border-border pl-5">
      <p className="font-mono text-xs text-muted-foreground">{date}</p>
      <p className="mt-2 font-display text-base font-medium">{degree}</p>
    </div>
  );
}
