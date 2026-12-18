import { describe, it, expect } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { init } from "../server/local";
import {
  normalize,
  unique,
  verdict,
  trusted,
  structured,
} from "../server/feeds";
import {
  parse,
  months,
  match,
  assess,
  eligible,
  safe,
  today,
  closed,
} from "../src/core";
import { generate, type Env } from "../server/app";
import { csv, parseCSV } from "../src/tracker";
import { route } from "../src/tools";
import { searchJobs } from "../src/studio";
const p: Record<string, any> = {
  ...parse(
    "Alex Student\nEducation\nBS Computer Science, Example University, May 2027\nInternships\nData Science internship with Python and SQL\nResearch\nMulti-agent AI\nProjects\n25+ AI agents, 41 reusable AI skills, REST APIs, Microsoft Graph, enterprise data integrations, document ingestion pipelines, Python, RAG, vector databases\nSkills\nJava JavaScript React Flutter SQL Cloud",
  ),
  titles: "AI Engineer, Software Engineer, AI Evaluation, Data Science",
};
const j = normalize(
  {
    title: "AI Engineer",
    company_name: "Acme",
    absolute_url: "https://job-boards.greenhouse.io/acme/jobs/1",
    location: { name: "Austin" },
    content: "<b>Python</b> and SQL. Recruiter: June Smith. $85,000 - $120,000",
  },
  { type: "Greenhouse" },
)!;
describe("resume review", () => {
  it("separates mixed-case labels in one paragraph", () => {
    const r = parse(
      "Morgan Ray Education: Example College, May 2027 Technical Skills: Swift, Zig Selected Projects: Wrote a compiler",
    );
    expect(r.name).toBe("Morgan Ray");
    expect(r.skills).toContain("Swift, Zig");
    expect(r.education).toContain("Example College");
    expect(r.projects).toBe("Wrote a compiler");
  });
  it("preserves header data, unclassified lines, unfamiliar skills and inline sections", () => {
    const text =
      "Jordan Lee | jordan@example.test\r\nAvailable in May\r\nProfessional Summary: Builds data pipelines.\r\nE D U C A T I O N\r\nExample University\r\nB.S. Computer Science · Expected May 2027\r\nRelevant Coursework: Operating Systems, Algorithms\r\nTECHNICAL SKILLS: Python, DuckDB, Zig\r\nTools: dbt, Airbyte\r\nSelected Projects — Offline search engine\r\nHonors & Awards: Dean's List";
    const r = parse(text);
    expect(r.text).toBe(text);
    expect(r.name).toBe("Jordan Lee");
    expect(r.contact).toBe("jordan@example.test");
    expect(r.additional).toContain("Available in May");
    expect(r.summary).toContain("Builds data pipelines");
    expect(r.university).toBe("Example University");
    expect(r.degree).toContain("B.S.");
    expect(r.graduation).toBe("May 2027");
    expect(r.coursework).toContain("Algorithms");
    expect(r.skills).toContain("Python, DuckDB, Zig\nTools: dbt, Airbyte");
    expect(r.projects).toBe("Offline search engine");
    expect(r.accomplishments).toContain("Dean's List");
  });
  it("keeps all internship and research bullets together until the next role", () => {
    const r = parse(
      "Avery Hill\nRelevant Work Experience\nData Science Intern | June 2022 - Aug 2022\n• Built 3 tools\n• Created dashboards\nResearch Assistant | Jan 2023 - June 2023\n• Studied retrieval\nSoftware Engineer | Jan 2024 - Dec 2024\n• Built an internal API",
    );
    expect(r.internships).toContain("Created dashboards");
    expect(r.research).toContain("Studied retrieval");
    expect(r.work).toContain("internal API");
    expect(r.work).not.toContain("Research");
    expect(r.years).toBe(1);
  });
  it("handles flattened PDF text with multiple headings on a line", () => {
    const r = parse(
      "Taylor Jones EDUCATION Example University, BS 2026 PROFESSIONAL EXPERIENCE Developer at Acme PROJECTS Solar tracker TECHNICAL SKILLS Python, Qdrant",
    );
    expect(r.education).toContain("Example University");
    expect(r.work).toBe("Developer at Acme");
    expect(r.projects).toBe("Solar tracker");
    expect(r.skills).toContain("Qdrant");
  });
  it("retains free-form text and repeated sections", () => {
    const r = parse(
      "Nora Chen\nOpen source contributor\nFounded a coding group\nProjects: Project One\nPersonal Projects: Project Two\nCertifications: Example Cert",
    );
    expect(r.additional).toBe(
      "Open source contributor\nFounded a coding group",
    );
    expect(r.projects).toBe("Project One\nProject Two");
    expect(r.certifications).toBe("Example Cert");
  });
});
describe("matching", () => {
  it("separates explicit preferred skills from requirements", () => {
    const m = match(
      {
        ...j,
        description: "Python is required. SQL preferred.",
        skills: ["Python", "SQL"],
      },
      { skills: "Python" },
    );
    expect(m.preferred).toEqual(["SQL"]);
    expect(m.required).toEqual(["Python"]);
    expect(m.score).toBe(100);
  });
  it("distinguishes student work and merges overlaps", () => {
    expect(p.years).toBe(0);
    expect(p.graduation).toContain("2027");
    expect(p.skills).toContain("JavaScript");
    expect(
      months(
        "Jan 2020 - Dec 2020\nJul 2020 - Jan 2021\nInternship 2018 - 2019",
      ),
    ).toBe(13);
  });
  it("highlights AI, remote evaluation and graduate roles", () => {
    for (const title of [
      "AI Engineer",
      "Software Engineer New Grad",
      "AI Evaluation",
    ])
      expect(
        match({ ...j, title, mode: "Remote" }, p).score,
      ).toBeGreaterThanOrEqual(80);
  });
  it("warns about experience and eligibility", () => {
    expect(match({ ...j, years: 8 }, p).warnings.length).toBeGreaterThan(0);
    expect(
      match(
        { ...j, description: "Must graduate between May 2024 and June 2025." },
        p,
      ).warnings[0],
    ).toContain("exclude");
    expect(eligible({ ...j, years: 8 }, { maxYears: 2 })).toBe(false);
  });
  it("uses unknown when evidence is sparse", () => {
    expect(match(j, p).competition).toBe("Unknown");
    expect(match({ ...j, skills: [] }, {}).score).toBeNull();
  });
  it("filters time, remote and salary", () => {
    const r = match(
      { ...j, posted: new Date().toISOString(), mode: "Remote" },
      p,
    );
    expect(
      searchJobs(
        [r],
        "remote jobs over $90,000 posted in the last 48 hours",
        p,
        [],
      ),
    ).toHaveLength(1);
    expect(searchJobs([r], "jobs over $130,000", p, [])).toHaveLength(0);
  });
});
describe("feeds and trust", () => {
  it("routes user commands without silently activating a paid tool", () => {
    expect(route("search the web", false)).toBe("search_jobs");
    expect(route("generate cover letter", false)).toBe("generate_cover_letter");
    expect(route("verify saved jobs", false)).toBe("verify_job");
  });
  it("normalizes ATS and deduplicates", () => {
    expect(j.skills).toContain("SQL");
    expect(j.max).toBe(120000);
    expect(j.contact).toBe("June Smith");
    expect(unique([j, { ...j, id: "duplicate" }])).toHaveLength(1);
    expect(
      normalize(
        { hostedUrl: j.url, text: "Test", categories: { location: "Europe" } },
        { name: "A", type: "Lever" },
      )?.title,
    ).toBe("Test");
    expect(
      normalize(
        { jobUrl: j.url, title: "Data", isListed: false },
        { name: "A", type: "Ashby" },
      ),
    ).toBeNull();
  });
  it("parses JSON-LD without trusting the supplied URL", () => {
    expect(
      structured(
        '<script type="application/ld+json">{"@type":"JobPosting","url":"javascript:bad"}</script>',
        j.url,
      )?.url,
    ).toBe(j.url);
  });
  it("requires stronger evidence than a 200", () => {
    const r = { status: 200, text: "home", location: null };
    expect(verdict(j, r).status).toBe("Verification Required");
    expect(
      verdict(j, { ...r, text: 'AI Engineer <form id="application">' }, true)
        .status,
    ).toBe("Verified Open");
    expect(verdict(j, { ...r, status: 403 }).status).toBe(
      "Verification Required",
    );
    expect(verdict(j, { ...r, status: 410 }).status).toBe("Closed");
    expect(
      closed({ ...j, ...verdict({ ...j, expires: "2020-01-01" }, r) }),
    ).toBe(true);
  });
  it("separates sender and listing evidence", () => {
    expect(assess("urgent gift card", j).result).toBe("Potential scam");
    expect(assess("hi@gmail.com", j).result).toBe("Needs verification");
  });
  it("only fetches approved board hosts", () => {
    for (const url of [
      "file:///tmp",
      "https://localhost/",
      "https://127.0.0.1",
      "javascript:alert(1)",
      "https://jobicy.com@other.com",
    ])
      expect(safe(url)).toBe("");
    expect(trusted(j.url, [])).toBe(false);
    expect(trusted(j.url, [{ type: "Greenhouse", token: "acme" }])).toBe(true);
    expect(trusted("https://jobicy.com.fake.net/jobs/123", [])).toBe(false);
  });
  it("escapes spreadsheet formulas and round trips a row", () => {
    const out = csv([{ ...j, stage: "Applied", notes: "=1+1" }]);
    expect(out).toContain("'=1+1");
    expect(parseCSV(out)[0].company).toBe(j.company);
  });
  it("uses fallback on quota or provider failure", async () => {
    const e = {
      AI: {
        run: async () => {
          throw Error();
        },
      },
    } as unknown as Env;
    for (const consent of [false, true])
      for (const ok of [false, true])
        expect(
          (
            await generate(e, async () => ok, "u", {
              consent,
              evidence: "redacted",
            })
          ).text,
        ).toBe("");
  });
});
it("enforces RLS, scoped RPC, atomic quota and idempotent scheduled work in PostgreSQL", async () => {
  const pg = new PGlite();
  await init(pg);
  const u = crypto.randomUUID(),
    other = crypto.randomUUID();
  const call = async (op: string, id: string, p: unknown = {}) =>
    (
      await pg.query<any>("select fit($1,$2,$3) as x", [
        op,
        id,
        JSON.stringify(p),
      ])
    ).rows[0].x;
  await pg.exec(
    "insert into auth.users(id) values ('" + u + "'),('" + other + "')",
  );
  await call("save", u, [
    {
      table: "profiles",
      id: "main",
      data: { name: "private", titles: "AI Engineer", skills: "Python, SQL" },
    },
    {
      table: "applications",
      id: "one",
      data: { company: "Acme", assessment: today() },
    },
    { table: "saved_searches", id: "one", data: { term: "AI" } },
  ]);
  expect((await call("read", other)).profiles).toEqual([]);
  await expect(call("admin", other)).rejects.toThrow();
  await pg.exec("set role authenticated; set app.uid='" + other + "'");
  expect((await pg.query("select * from profiles")).rows).toHaveLength(0);
  await expect(call("read", u)).rejects.toThrow();
  await pg.exec("reset role");
  await call("finish", u, { id: "Jobicy", data: [j] });
  await call("notify", u);
  await call("notify", u);
  expect((await call("read", u)).notifications).toHaveLength(3);
  expect(await call("quota", u, { id: "test", max: 1 })).toBe(true);
  expect(await call("quota", other, { id: "test", max: 1 })).toBe(false);
  await pg.query("delete from auth.users where id=$1", [u]);
  expect((await call("read", u)).profiles).toEqual([]);
  await pg.close();
}, 30000);
