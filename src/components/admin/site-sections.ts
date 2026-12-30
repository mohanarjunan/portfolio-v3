import type { SectionKey } from "@/lib/site-content";

export type FieldDef = {
  key: string;
  label: string;
  kind: "text" | "textarea" | "accent" | "tags" | "date" | "resume";
  hint?: string;
  /** Starts a new sub-heading above this field. */
  group?: string;
  /** Takes the full width of the form. */
  wide?: boolean;
};

export type ListDef = {
  key: string;
  label: string;
  itemLabel: string;
  titleKey: string;
  max: number;
  fields: FieldDef[];
  blank: Record<string, unknown>;
};

export type SectionDef = {
  key: SectionKey;
  title: string;
  description: string;
  fields: FieldDef[];
  lists: ListDef[];
};

const projectFields: FieldDef[] = [
  { key: "name", label: "Project name", kind: "text" },
  { key: "category", label: "Small label", kind: "text", hint: "For example: Current · Backend" },
  { key: "description", label: "Summary", kind: "textarea", wide: true },
  { key: "detail", label: "What you did", kind: "textarea", wide: true },
  { key: "stack", label: "Technologies", kind: "tags", wide: true },
  { key: "accent", label: "Colour", kind: "accent", wide: true },
];
const blankProject = { name: "", category: "", accent: "accent", description: "", detail: "", stack: [] };

function heading(prefix: string, group: string): FieldDef[] {
  return [
    { key: `${prefix}Label`, label: "Small label", kind: "text", group },
    { key: `${prefix}Title`, label: "Heading", kind: "text" },
    { key: `${prefix}Subtitle`, label: "Line beside the heading", kind: "text", wide: true },
  ];
}

export const SECTION_DEFS: Record<SectionKey, SectionDef> = {
  hero: {
    key: "hero",
    title: "Introduction",
    description: "The first thing visitors see: your headline, intro and the facts below it.",
    lists: [],
    fields: [
      { key: "eyebrow", label: "Role above the headline", kind: "text", wide: true },
      { key: "headline", label: "Headline", kind: "text", wide: true },
      { key: "intro", label: "Intro paragraph", kind: "textarea", wide: true },
      { key: "name", label: "Your name", kind: "text", hint: "Shown in bold where it appears in the intro" },
      { key: "location", label: "Location", kind: "text" },
      { key: "primaryCta", label: "Main button", kind: "text" },
      { key: "resumeLabel", label: "Résumé button", kind: "text" },
      { key: "careerStartDate", label: "Career start date", kind: "date", hint: "Used to count your years of experience" },
      { key: "experienceSuffix", label: "Text after the years", kind: "text", hint: "For example: years in fintech" },
      { key: "pillLabel", label: "Award badge", kind: "text", hint: "Leave empty to hide it", wide: true },
    ],
  },
  flow: {
    key: "flow",
    title: "Service flow panel",
    description: "The panel beside your introduction.",
    fields: [
      { key: "title", label: "Panel title", kind: "text" },
      { key: "badge", label: "Badge on the right", kind: "text" },
      { key: "footerLeft", label: "Bottom label, left", kind: "text", group: "Labels under the line" },
      { key: "footerMiddle", label: "Bottom label, middle", kind: "text" },
      { key: "footerRight", label: "Bottom label, right", kind: "text" },
    ],
    lists: [
      {
        key: "nodes",
        label: "Steps",
        itemLabel: "Step",
        titleKey: "label",
        max: 8,
        blank: { label: "", detail: "", accent: "accent" },
        fields: [
          { key: "label", label: "Step", kind: "text" },
          { key: "detail", label: "Note on the right", kind: "text" },
          { key: "accent", label: "Colour", kind: "accent", wide: true },
        ],
      },
    ],
  },
  expertise: {
    key: "expertise",
    title: "Expertise summary",
    description: "The short columns under your introduction.",
    fields: [],
    lists: [
      {
        key: "items",
        label: "Columns",
        itemLabel: "Column",
        titleKey: "title",
        max: 6,
        blank: { title: "", text: "", accent: "accent" },
        fields: [
          { key: "title", label: "Title", kind: "text", wide: true },
          { key: "text", label: "Text", kind: "textarea", wide: true },
          { key: "accent", label: "Colour", kind: "accent", wide: true },
        ],
      },
    ],
  },
  projects: {
    key: "projects",
    title: "Projects",
    description: "The main project cards.",
    fields: [],
    lists: [
      { key: "items", label: "Projects", itemLabel: "Project", titleKey: "name", max: 20, blank: blankProject, fields: projectFields },
    ],
  },
  academic: {
    key: "academic",
    title: "Academic and freelance projects",
    description: "The second set of project cards.",
    fields: [],
    lists: [
      { key: "items", label: "Projects", itemLabel: "Project", titleKey: "name", max: 20, blank: blankProject, fields: projectFields },
    ],
  },
  skills: {
    key: "skills",
    title: "Technical stack",
    description: "Your skills, grouped.",
    fields: [],
    lists: [
      {
        key: "groups",
        label: "Groups",
        itemLabel: "Group",
        titleKey: "label",
        max: 8,
        blank: { label: "", accent: "accent", items: [] },
        fields: [
          { key: "label", label: "Group name", kind: "text", wide: true },
          { key: "items", label: "Skills", kind: "tags", wide: true },
          { key: "accent", label: "Colour", kind: "accent", wide: true },
        ],
      },
    ],
  },
  education: {
    key: "education",
    title: "Education",
    description: "Shown beside your technical stack.",
    fields: [{ key: "institution", label: "College or university", kind: "text", wide: true }],
    lists: [
      {
        key: "items",
        label: "Degrees",
        itemLabel: "Degree",
        titleKey: "degree",
        max: 6,
        blank: { period: "", degree: "" },
        fields: [
          { key: "degree", label: "Degree", kind: "text" },
          { key: "period", label: "Years", kind: "text", hint: "For example: 2022 — 2024" },
        ],
      },
    ],
  },
  contact: {
    key: "contact",
    title: "Contact",
    description: "The closing panel and its buttons. Leave a link empty to hide its button.",
    lists: [],
    fields: [
      { key: "label", label: "Small label", kind: "text" },
      { key: "location", label: "Location", kind: "text" },
      { key: "heading", label: "Heading", kind: "text", wide: true },
      { key: "text", label: "Text", kind: "textarea", wide: true },
      { key: "resumeLabel", label: "Résumé button", kind: "text", group: "Buttons" },
      { key: "emailLabel", label: "Email button", kind: "text" },
      { key: "resumeUrl", label: "Résumé file", kind: "resume", wide: true },
      { key: "email", label: "Email address", kind: "text", wide: true },
      { key: "linkedinUrl", label: "LinkedIn link", kind: "text", wide: true },
      { key: "githubUrl", label: "GitHub link", kind: "text", wide: true },
    ],
  },
  footer: {
    key: "footer",
    title: "Footer",
    description: "The two lines at the very bottom.",
    lists: [],
    fields: [
      { key: "left", label: "Left line", kind: "text", wide: true },
      { key: "right", label: "Right line", kind: "text", wide: true },
    ],
  },
  header: {
    key: "header",
    title: "Top bar",
    description: "Your name mark, the menu and the button at the top of the page.",
    lists: [],
    fields: [
      { key: "brandPrimary", label: "Name mark, coloured part", kind: "text" },
      { key: "brandSecondary", label: "Name mark, grey part", kind: "text" },
      { key: "navExperience", label: "Menu: experience", kind: "text", group: "Menu" },
      { key: "navRecognition", label: "Menu: recognition", kind: "text" },
      { key: "navWork", label: "Menu: projects", kind: "text" },
      { key: "navStack", label: "Menu: stack", kind: "text" },
      { key: "ctaLabel", label: "Button", kind: "text" },
    ],
  },
  headings: {
    key: "headings",
    title: "Section headings",
    description: "The heading and side line of each section.",
    lists: [],
    fields: [
      ...heading("experience", "Experience"),
      ...heading("recognition", "Recognition"),
      ...heading("projects", "Projects"),
      ...heading("academic", "Academic and freelance"),
      ...heading("stack", "Technical stack"),
    ],
  },
  seo: {
    key: "seo",
    title: "Search and sharing",
    description: "The title in the browser tab and the description shown in search results and link previews.",
    lists: [],
    fields: [
      { key: "title", label: "Page title", kind: "text", wide: true },
      { key: "description", label: "Description", kind: "textarea", wide: true },
    ],
  },
};
