import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Fragment } from "react";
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

import {
  ACCENT_BG,
  ACCENT_TEXT,
  formatAwardDate,
  formatCompanyLine,
  formatPeriod,
} from "@/lib/portfolio-content";
import { portfolioContentQuery } from "@/lib/portfolio-queries";
import { DEFAULT_SITE_CONTENT, yearsOfExperience } from "@/lib/site-content";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(portfolioContentQuery),
  head: ({ loaderData }) => {
    const seo = loaderData?.site.seo ?? DEFAULT_SITE_CONTENT.seo;
    return {
      meta: [
        { title: seo.title },
        { name: "description", content: seo.description },
        { property: "og:title", content: seo.title },
        { property: "og:description", content: seo.description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: Portfolio,
});

function Portfolio() {
  const { data } = useSuspenseQuery(portfolioContentQuery);
  const featuredAwards = data.achievements.filter((item) => item.featured);
  const otherAwards = data.achievements.filter((item) => !item.featured);
  const { header, hero, flow, expertise, headings, skills, education, contact, footer } = data.site;
  const experience = yearsOfExperience(hero.careerStartDate, new Date());

  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground selection:bg-accent/30">
      <div className="ambient-light" aria-hidden="true" />

      <header className="sticky top-0 z-50 border-b border-border/70 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-6">
          <a href="#top" className="font-mono text-sm font-medium" aria-label="Back to top">
            <span className="text-accent">{header.brandPrimary}</span>
            <span className="text-muted-foreground">{header.brandSecondary}</span>
          </a>
          <nav
            className="hidden items-center gap-7 text-sm text-muted-foreground md:flex"
            aria-label="Main navigation"
          >
            <a className="transition-colors hover:text-foreground" href="#experience">
              {header.navExperience}
            </a>
            <a className="transition-colors hover:text-foreground" href="#recognition">
              {header.navRecognition}
            </a>
            <a className="transition-colors hover:text-foreground" href="#work">
              {header.navWork}
            </a>
            <a className="transition-colors hover:text-foreground" href="#stack">
              {header.navStack}
            </a>
          </nav>
          <a className="action-primary" href="#contact">
            {header.ctaLabel} <ArrowDown size={14} />
          </a>
        </div>
      </header>

      <main id="top" className="relative mx-auto max-w-6xl px-5 sm:px-6">
        <section className="grid min-h-[calc(100svh-4rem)] grid-cols-1 content-center gap-12 py-16 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-7">
            <div className="reveal d1 flex items-center gap-3 font-mono text-xs uppercase text-accent">
              <span className="status-dot" aria-hidden="true" />
              {hero.eyebrow}
            </div>
            <h1 className="reveal d2 mt-5 max-w-3xl font-display text-5xl font-semibold leading-none sm:text-6xl lg:text-7xl">
              {hero.headline}
            </h1>
            <p className="reveal d3 mt-7 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              <Intro text={hero.intro} name={hero.name} />
            </p>
            <div className="reveal d4 mt-9 flex flex-wrap gap-3">
              <a className="action-primary" href="#work">
                {hero.primaryCta} <ArrowDown size={15} />
              </a>
              {contact.resumeUrl && (
                <a
                  className="action-secondary"
                  href={contact.resumeUrl}
                  download="Mohan_Arjunan_Resume.pdf"
                >
                  {hero.resumeLabel} <Download size={15} />
                </a>
              )}
            </div>
            <div className="reveal d4 mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 font-mono text-sm text-muted-foreground">
              {hero.location && (
                <span className="inline-flex items-center gap-2">
                  <MapPin size={14} className="text-sky" />
                  {hero.location}
                </span>
              )}
              {experience !== null && (
                <span className="inline-flex items-center gap-2">
                  <BriefcaseBusiness size={14} className="text-amber" />
                  {experience}+ {hero.experienceSuffix}
                </span>
              )}
              {hero.pillLabel && (
                <a href="#recognition" className="award-pill">
                  <Award size={14} aria-hidden="true" />
                  {hero.pillLabel}
                </a>
              )}
            </div>
          </div>

          <div className="reveal d3 lg:col-span-5 lg:self-center">
            <div className="system-panel">
              <div className="flex items-center justify-between border-b border-border/70 pb-4">
                <p className="font-mono text-[11px] uppercase text-muted-foreground">
                  {flow.title}
                </p>
                <span className="font-mono text-[10px] text-accent">{flow.badge}</span>
              </div>
              <div className="mt-6">
                {flow.nodes.map((node, index) => (
                  <Fragment key={`${index}-${node.label}`}>
                    {index > 0 && <FlowConnector />}
                    <FlowNode color={ACCENT_BG[node.accent]} label={node.label} detail={node.detail} />
                  </Fragment>
                ))}
              </div>
              <div className="flow-line mt-7" />
              <div className="mt-4 flex justify-between font-mono text-[10px] text-muted-foreground">
                <span>{flow.footerLeft}</span>
                <span>{flow.footerMiddle}</span>
                <span>{flow.footerRight}</span>
              </div>
            </div>
          </div>
        </section>

        <section aria-label="Expertise summary" className="border-t border-border/70 py-14">
          <div className="grid gap-9 md:grid-cols-3">
            {expertise.items.map((item, index) => (
              <Expertise
                key={`${index}-${item.title}`}
                number={String(index + 1).padStart(2, "0")}
                tone={ACCENT_TEXT[item.accent]}
                title={item.title}
              >
                {item.text}
              </Expertise>
            ))}
          </div>
        </section>

        <section id="experience" className="scroll-mt-20 border-t border-border/70 py-16">
          <SectionHeading
            code="01"
            codeTitle={headings.experienceLabel}
            title={headings.experienceTitle}
            subtitle={headings.experienceSubtitle}
          />
          <div className="mt-10 border-l border-border pl-5 sm:pl-8">
            {data.positions.map((position) => (
              <ExperienceRow
                key={position.id}
                date={formatPeriod(position.startDate, position.endDate)}
                title={position.title}
                company={formatCompanyLine(position.company, position.location)}
                tone={ACCENT_BG[position.accent]}
              >
                {position.description}
              </ExperienceRow>
            ))}
          </div>
        </section>

        <section id="recognition" className="scroll-mt-20 border-t border-border/70 py-16">
          <SectionHeading
            code="02"
            codeTitle={headings.recognitionLabel}
            title={headings.recognitionTitle}
            subtitle={headings.recognitionSubtitle}
          />
          {featuredAwards.map((award, index) => {
            const awarded = formatAwardDate(award.awardedOn);
            return (
              <article className={`award-panel ${index === 0 ? "mt-10" : "mt-5"}`} key={award.id}>
                <div className="award-medal" aria-hidden="true">
                  <Award size={30} strokeWidth={1.5} />
                </div>
                <div className="min-w-0">
                  {award.eyebrow && (
                    <p className="font-mono text-[11px] uppercase text-amber">{award.eyebrow}</p>
                  )}
                  <h3 className="mt-3 font-display text-3xl font-semibold leading-tight sm:text-4xl">
                    {award.title}
                    {award.titleHighlight && (
                      <>
                        {" "}
                        <span className="text-amber">{award.titleHighlight}</span>
                      </>
                    )}
                  </h3>
                  {award.description && (
                    <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground">
                      {award.description}
                    </p>
                  )}
                </div>
                {awarded && (
                  <div className="award-date">
                    <p className="font-mono text-[10px] uppercase text-muted-foreground">Awarded</p>
                    <p className="mt-2 font-display text-2xl font-medium">{awarded.day}</p>
                    <p className="font-mono text-xs text-muted-foreground">{awarded.year}</p>
                  </div>
                )}
              </article>
            );
          })}
          {otherAwards.length > 0 && (
            <div className={`${featuredAwards.length > 0 ? "mt-5" : "mt-10"} grid gap-5 md:grid-cols-2`}>
              {otherAwards.map((win) => (
                <article className="project-card" key={win.id}>
                  <div className="flex items-start justify-between gap-5">
                    <div className="min-w-0">
                      {win.eyebrow && (
                        <p className={`font-mono text-[11px] uppercase ${ACCENT_TEXT[win.accent]}`}>
                          {win.eyebrow}
                        </p>
                      )}
                      <h3 className="mt-3 font-display text-2xl font-medium">
                        {win.title}
                        {win.titleHighlight && (
                          <>
                            {" "}
                            <span className={ACCENT_TEXT[win.accent]}>{win.titleHighlight}</span>
                          </>
                        )}
                      </h3>
                    </div>
                    <Trophy
                      size={22}
                      strokeWidth={1.5}
                      className={`shrink-0 ${ACCENT_TEXT[win.accent]}`}
                      aria-hidden="true"
                    />
                  </div>
                  {win.description && (
                    <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                      {win.description}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        <section id="work" className="scroll-mt-20 border-t border-border/70 py-16">
          <SectionHeading
            code="03"
            codeTitle={headings.projectsLabel}
            title={headings.projectsTitle}
            subtitle={headings.projectsSubtitle}
          />
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {data.site.projects.items.map((project, index) => (
              <article className="project-card" key={`${index}-${project.name}`}>
                <div className="flex items-start justify-between gap-5">
                  <div>
                    <p className={`font-mono text-[11px] uppercase ${ACCENT_TEXT[project.accent]}`}>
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
                  {project.stack.map((item, chip) => (
                    <span className="tech-chip" key={`${chip}-${item}`}>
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
            codeTitle={headings.academicLabel}
            title={headings.academicTitle}
            subtitle={headings.academicSubtitle}
          />
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {data.site.academic.items.map((project, index) => (
              <article className="project-card" key={`${index}-${project.name}`}>
                <div className="flex items-start justify-between gap-5">
                  <div>
                    <p className={`font-mono text-[11px] uppercase ${ACCENT_TEXT[project.accent]}`}>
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
                  {project.stack.map((item, chip) => (
                    <span className="tech-chip" key={`${chip}-${item}`}>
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
            codeTitle={headings.stackLabel}
            title={headings.stackTitle}
            subtitle={headings.stackSubtitle}
          />
          <div className="mt-10 grid gap-10 lg:grid-cols-12">
            <div className="space-y-8 lg:col-span-8">
              {skills.groups.map((group, index) => (
                <div key={`${index}-${group.label}`}>
                  <p className={`font-mono text-[11px] uppercase ${ACCENT_TEXT[group.accent]}`}>
                    {group.label}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {group.items.map((item, chip) => (
                      <span className="skill-chip" key={`${chip}-${item}`}>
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
                {education.items.map((item, index) => (
                  <Education key={`${index}-${item.degree}`} date={item.period} degree={item.degree} />
                ))}
              </div>
              {education.institution && (
                <p className="mt-7 text-sm leading-relaxed text-muted-foreground">
                  {education.institution}
                </p>
              )}
            </aside>
          </div>
        </section>

        <section id="contact" className="scroll-mt-20 border-t border-border/70 py-16 sm:py-20">
          <div className="contact-panel">
            <div>
              <p className="font-mono text-xs uppercase text-accent">
                06{contact.label && ` · ${contact.label}`}
              </p>
              <h2 className="mt-4 max-w-2xl font-display text-3xl font-semibold leading-tight sm:text-5xl">
                {contact.heading}
              </h2>
              {contact.text && <p className="mt-5 max-w-xl text-muted-foreground">{contact.text}</p>}
            </div>
            <div className="mt-9 flex flex-wrap gap-3">
              {contact.resumeUrl && (
                <a className="action-primary" href={contact.resumeUrl} target="_blank" rel="noreferrer">
                  <Download size={16} />
                  {contact.resumeLabel}
                </a>
              )}
              {contact.email && (
                <a className="action-primary" href={`mailto:${contact.email}`}>
                  <Mail size={16} />
                  {contact.emailLabel}
                </a>
              )}
              {contact.linkedinUrl && (
                <a className="action-secondary" href={contact.linkedinUrl} target="_blank" rel="noreferrer">
                  <Linkedin size={16} />
                  LinkedIn
                </a>
              )}
              {contact.githubUrl && (
                <a className="action-secondary" href={contact.githubUrl} target="_blank" rel="noreferrer">
                  <Github size={16} />
                  GitHub
                </a>
              )}
            </div>
            {contact.location && (
              <p className="mt-7 inline-flex items-center gap-2 font-mono text-xs text-muted-foreground">
                <MapPin size={14} />
                {contact.location}
              </p>
            )}
          </div>
        </section>
      </main>

      <footer className="border-t border-border/70">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-7 font-mono text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>{footer.left}</p>
          <p>{footer.right}</p>
        </div>
      </footer>
    </div>
  );
}

function Intro({ text, name }: { text: string; name: string }) {
  const at = name ? text.indexOf(name) : -1;
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <strong className="font-medium text-foreground">{name}</strong>
      {text.slice(at + name.length)}
    </>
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
