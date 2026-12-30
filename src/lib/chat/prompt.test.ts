import { describe, expect, test } from "vitest";
import { formatYearMonth } from "../resume/dates";
import { loadResume } from "../resume/load";
import { buildSystemPrompt, INSTRUCTIONS } from "./prompt";

const resume = loadResume();
const prompt = buildSystemPrompt(resume);

describe("buildSystemPrompt", () => {
  test("starts with the instructions, then the facts", () => {
    expect(prompt.startsWith(`${INSTRUCTIONS}\n\n<facts>\n`)).toBe(true);
    expect(prompt.endsWith("\n</facts>")).toBe(true);
  });

  test.each(resume.roles.map((role) => [role.id, role] as const))(
    "includes the %s role in full",
    (_id, role) => {
      const start = prompt.indexOf(`### ${role.title} at ${role.company}\n`);
      expect(start).toBeGreaterThan(-1);
      // Only this role's block, so a fact listed under another role doesn't count
      const block = prompt.slice(start).split("\n\n")[0];

      expect(block).toContain(formatYearMonth(role.start));
      expect(block).toContain(role.end ? formatYearMonth(role.end) : "present");
      expect(block).toContain(role.location);
      for (const text of [...role.bullets, ...(role.tags ?? [])]) {
        expect(block).toContain(text);
      }
    },
  );

  test("includes the summary, skills and education", () => {
    expect(prompt).toContain(resume.summary);
    for (const skill of resume.skills.flatMap((group) => group.items)) {
      expect(prompt).toContain(skill);
    }
    for (const { school, degree } of resume.education) {
      expect(prompt).toContain(`${degree}, ${school}`);
    }
  });

  test("marks a role with no end date as present", () => {
    const [role] = resume.roles;
    const current = { ...resume, roles: [{ ...role, end: undefined }] };
    expect(buildSystemPrompt(current)).toContain(
      `Dates: ${formatYearMonth(role.start)} to present`,
    );
  });

  test("leaves out optional fields that are missing", () => {
    const [{ id, company, title, location, start, bullets }] = resume.roles;
    const minimal = {
      ...resume,
      roles: [{ id, company, title, location, start, bullets }],
    };
    const result = buildSystemPrompt(minimal);
    expect(result).not.toContain("Skills used:");
    expect(result).not.toContain("undefined");
  });

  test("is identical for identical input", () => {
    expect(buildSystemPrompt(loadResume(), "Fake fact.")).toBe(
      buildSystemPrompt(loadResume(), "Fake fact."),
    );
  });

  test("includes personal facts inside the facts", () => {
    expect(buildSystemPrompt(resume, "Fake fact.\n")).toMatch(
      /\n\n## Personal\nFake fact\.\n<\/facts>$/,
    );
  });

  test.each([undefined, "", " \n "])(
    "has no personal section when the facts are %j",
    (personalFacts) => {
      const result = buildSystemPrompt(resume, personalFacts);
      expect(result).toBe(prompt);
      expect(result).not.toContain("## Personal");
    },
  );
});
