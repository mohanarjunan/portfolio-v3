import { describe, expect, it } from "vitest";

import {
  achievementInputSchema,
  formatAwardDate,
  formatCompanyLine,
  formatPeriod,
  positionInputSchema,
} from "@/lib/portfolio-content";

const position = {
  title: "Senior Developer",
  company: "FinSurge Pvt. Ltd.",
  location: "Nagercoil",
  description: "",
  startMonth: "2027-01",
  endMonth: null,
  accent: "sky" as const,
};

describe("career positions", () => {
  it("shows a current position as running to the present", () => {
    expect(formatPeriod("2024-12-01", null)).toBe("DEC 2024 — PRESENT");
  });

  it("shows a past position with both months", () => {
    expect(formatPeriod("2023-12-04", "2024-12-01")).toBe("DEC 2023 — DEC 2024");
  });

  it("joins company and location, and drops an empty location", () => {
    expect(formatCompanyLine("FinSurge Pvt. Ltd.", "Nagercoil")).toBe("FinSurge Pvt. Ltd. · Nagercoil");
    expect(formatCompanyLine("FinSurge Pvt. Ltd.", " ")).toBe("FinSurge Pvt. Ltd.");
  });

  it("accepts a current position and refuses one without a title", () => {
    expect(positionInputSchema.safeParse(position).success).toBe(true);
    expect(positionInputSchema.safeParse({ ...position, title: "  " }).success).toBe(false);
  });

  it("refuses an end month before the start month", () => {
    expect(positionInputSchema.safeParse({ ...position, endMonth: "2026-12" }).success).toBe(false);
  });
});

describe("achievements", () => {
  it("splits the award date into day and year", () => {
    expect(formatAwardDate("2026-12-19")).toEqual({ day: "19 Dec", year: "2026" });
    expect(formatAwardDate(null)).toBeNull();
  });

  it("requires a title", () => {
    const achievement = {
      featured: false,
      eyebrow: "",
      title: "",
      titleHighlight: "",
      description: "",
      awardedOn: null,
      accent: "amber" as const,
    };
    expect(achievementInputSchema.safeParse(achievement).success).toBe(false);
    expect(achievementInputSchema.safeParse({ ...achievement, title: "Hackathon Winner" }).success).toBe(true);
  });
});

import {
  DEFAULT_SITE_CONTENT,
  resolveSiteContent,
  SECTION_SCHEMAS,
  yearsOfExperience,
} from "@/lib/site-content";

describe("editable page content", () => {
  it("shows the original copy until a section is saved", () => {
    expect(resolveSiteContent([])).toEqual(DEFAULT_SITE_CONTENT);
  });

  it("uses a saved section and leaves the others alone", () => {
    const footer = { left: "New left", right: "New right" };
    const site = resolveSiteContent([{ key: "footer", content: footer }]);
    expect(site.footer).toEqual(footer);
    expect(site.hero).toEqual(DEFAULT_SITE_CONTENT.hero);
  });

  it("falls back to the original copy when a saved section is broken", () => {
    const site = resolveSiteContent([{ key: "hero", content: { headline: 42 } }]);
    expect(site.hero).toEqual(DEFAULT_SITE_CONTENT.hero);
  });

  it("refuses an empty headline and links that aren't web addresses", () => {
    const hero = { ...DEFAULT_SITE_CONTENT.hero, headline: " " };
    expect(SECTION_SCHEMAS.hero.safeParse(hero).success).toBe(false);
    const contact = { ...DEFAULT_SITE_CONTENT.contact, githubUrl: "javascript:alert(1)" };
    expect(SECTION_SCHEMAS.contact.safeParse(contact).success).toBe(false);
    expect(SECTION_SCHEMAS.contact.safeParse({ ...contact, githubUrl: "" }).success).toBe(true);
  });

  it("counts years of experience in tenths, rounded up", () => {
    expect(yearsOfExperience("2023-12-04", new Date("2026-12-30"))).toBe(3.1);
    expect(yearsOfExperience("", new Date("2026-12-30"))).toBeNull();
  });
});
