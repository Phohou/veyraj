export type Row = Record<string, any>;
export type Job = {
  id: string;
  title: string;
  company: string;
  description: string;
  url: string;
  location: string;
  industry: string;
  type: string;
  mode: string;
  source: string;
  posted: string;
  checked: string;
  status: string;
  evidence: string;
  skills: string[];
  years?: number;
  salary: string;
  min?: number;
  max?: number;
  contact: string;
  expires?: string;
  size?: string;
};
export const day = 86400000,
  today = () => new Date().toISOString().slice(0, 10);
export const stages = [
  "Discovered",
  "Interested",
  "Preparing Application",
  "Applied",
  "Recruiter Contacted",
  "Online Assessment",
  "Phone Screen",
  "Technical Interview",
  "Final Interview",
  "Offer",
  "Accepted",
  "Rejected",
  "Withdrawn",
  "Closed",
];
export const categories = [
  "Artificial Intelligence",
  "Machine Learning",
  "Data Science",
  "Data Engineering",
  "Software Engineering",
  "Full-Stack Development",
  "Backend Development",
  "Cloud Engineering",
  "Business Intelligence",
  "Data Analytics",
  "Technology Consulting",
  "New Graduate Programs",
  "Internships",
  "Remote AI Training",
  "AI Response Evaluation",
  "AI Coding Evaluation",
  "Freelance Technical Work",
];
export const patterns = [
  /\bai\b|artificial intelligence|llm/i,
  /machine learning|\bml\b/i,
  /data scien/i,
  /data engineer/i,
  /software engineer|developer/i,
  /full.?stack/i,
  /back.?end/i,
  /cloud|devops/i,
  /business intelligence|power bi/i,
  /data analy/i,
  /consult/i,
  /new grad|graduate program|early career/i,
  /intern/i,
  /ai train|ai tutor|annotat/i,
  /evaluat|rater/i,
  /coding.*ai|ai.*cod/i,
  /freelance/i,
];
export const split = (s = ""): string[] =>
  s
    .split(/[,;\n]/)
    .map((x) => x.trim())
    .filter(Boolean);
export const lower = (s = "") => s.toLowerCase();
export const has = (s: string, t: string) => lower(s).includes(lower(t));
export function skills(text: string) {
  const corpus =
    " " +
    lower(text)
      .replace(/[^\w+#.]+/g, " ")
      .replace(/\.(?= |$)/g, "") +
    " ";
  return split(
    "Python,Java,JavaScript,TypeScript,React,Flutter,SQL,PostgreSQL,MySQL,Excel,Tableau,Power BI,Spark,C++,C#,Go,Rust,R,Swift,Kotlin,Node.js,GraphQL,REST,Microsoft Graph,Vector databases,RAG,LLM,AI,Machine Learning,Data Science,PyTorch,TensorFlow,AWS,Azure,GCP,Cloud,Kubernetes,Docker,Linux,Git,Salesforce,Marketing,Sales,Figma,Design,SEO,Accounting,Writing,Project Management,Customer Service,Communication,Leadership",
  ).filter((x) => corpus.includes(" " + lower(x) + " "));
}
// Section aliases are normalized for punctuation and letter spacing from PDFs.
export const sections = {
  contact: [
    "contact",
    "contact information",
    "contact details",
    "personal details",
    "personal information",
  ],
  summary: [
    "summary",
    "professional summary",
    "executive summary",
    "career summary",
    "summary of qualifications",
    "professional profile",
    "profile",
    "about me",
    "objective",
    "career objective",
    "professional objective",
    "qualifications summary",
  ],
  education: [
    "education",
    "educational background",
    "academic background",
    "academic history",
    "academic qualifications",
    "education and training",
    "education and certifications",
    "academic credentials",
    "education history",
  ],
  work: [
    "experience",
    "experiences",
    "work",
    "work experience",
    "work experiences",
    "professional experience",
    "professional experiences",
    "relevant experience",
    "relevant work experience",
    "professional work experience",
    "industry experience",
    "employment",
    "employment history",
    "work history",
    "professional history",
    "career history",
    "technical experience",
    "selected experience",
    "additional experience",
    "employment experience",
    "professional background",
  ],
  internships: [
    "internship",
    "internships",
    "internship experience",
    "internship experiences",
    "co ops and internships",
    "internships and co ops",
  ],
  research: [
    "research",
    "research experience",
    "research experiences",
    "academic research",
    "research projects",
    "research and publications",
    "research interests",
  ],
  projects: [
    "project",
    "projects",
    "selected projects",
    "academic projects",
    "personal projects",
    "technical projects",
    "key projects",
    "relevant projects",
    "featured projects",
    "notable projects",
    "independent projects",
    "project experience",
    "selected technical projects",
    "software projects",
    "engineering projects",
    "professional projects",
    "academic and personal projects",
  ],
  skills: [
    "skills",
    "technical skills",
    "technical proficiencies",
    "technical expertise",
    "technical competencies",
    "technical toolkit",
    "skills and technologies",
    "skills and abilities",
    "skills and tools",
    "key skills",
    "core skills",
    "professional skills",
    "core competencies",
    "skills summary",
    "programming languages",
    "technologies",
    "technology stack",
    "tools and technologies",
    "technical skills and tools",
    "areas of expertise",
    "computer skills",
    "relevant skills",
    "hard skills",
    "soft skills",
  ],
  certifications: [
    "certifications",
    "certificates",
    "licenses",
    "licenses and certifications",
    "certifications and licenses",
    "professional certifications",
    "training and certifications",
    "certifications and training",
    "credentials",
  ],
  leadership: [
    "leadership",
    "leadership experience",
    "leadership and involvement",
    "leadership and service",
    "leadership and activities",
    "leadership and extracurricular activities",
    "activities and leadership",
    "campus involvement",
    "extracurricular activities",
    "activities",
    "organizations",
    "professional affiliations",
  ],
  publications: [
    "publications",
    "selected publications",
    "publications and presentations",
    "papers",
    "presentations",
  ],
  accomplishments: [
    "honors",
    "awards",
    "honors and awards",
    "awards and honors",
    "achievements",
    "accomplishments",
    "key achievements",
    "awards and achievements",
    "honors and achievements",
    "recognition",
    "scholarships",
  ],
  coursework: [
    "coursework",
    "relevant coursework",
    "selected coursework",
    "relevant courses",
  ],
  volunteering: [
    "volunteering",
    "volunteer work",
    "volunteer experience",
    "community service",
    "community involvement",
  ],
  languages: ["spoken languages", "languages"],
  additional: [
    "additional information",
    "interests",
    "hobbies",
    "references",
    "other",
  ],
};
type Section = keyof typeof sections;
const headingKey = (s: string) =>
  lower(s.normalize("NFKC"))
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]/g, "");
const headings = new Map<string, Section>();
for (const key of Object.keys(sections) as Section[]) {
  for (const alias of sections[key]) headings.set(headingKey(alias), key);
}
const aliases = Object.values(sections)
  .flat()
  .sort((a, b) => b.length - a.length);
const headingPattern = aliases
  .map((s) =>
    s
      .toUpperCase()
      .replaceAll(" AND ", " (?:AND|&) ")
      .replaceAll(" ", "[ \\t]+"),
  )
  .join("|");
const inlineHeading = new RegExp(
  "^(" + headingPattern + ")\\s*(?::|\\||[–—]|-\\s+|\\t+)\\s*(.*)$",
  "i",
);
// Some PDF text layers concatenate a heading and the next block on one line.
const flatHeading = new RegExp(
  "(?:^|[ \\t])(" + headingPattern + ")(?=\\s|:|$)",
  "g",
);
// Preserve mixed-case labels when PDF extraction omits intervening newlines.
const joinedLabel = new RegExp(
  "(?:^|[ \\t])((?:" + headingPattern + ")[ \\t]*:)",
  "gim",
);
function resumeLines(text: string) {
  const lines: string[] = [];
  for (const raw of text
    .replace(/\r\n?|\f|\u2028|\u2029/g, "\n")
    .replace(joinedLabel, "\n$1")
    .split("\n")) {
    const line = raw
      .replace(/[\u00a0\u2007\u202f]/g, " ")
      .replace(/[\u200b\ufeff]/g, "")
      .trim();
    if (!line) continue;
    if (headings.has(headingKey(line)) || inlineHeading.test(line)) {
      lines.push(line);
      continue;
    }
    let start = 0;
    for (const m of line.matchAll(flatHeading)) {
      const index = m.index! + m[0].length - m[1].length;
      // Keep capitalized prose and job titles intact when the break is ambiguous.
      if (
        index &&
        !m[1].includes(" ") &&
        !/^(EDUCATION|PROJECTS|SKILLS|EXPERIENCE|CERTIFICATIONS|INTERNSHIPS|PUBLICATIONS|AWARDS)$/.test(
          m[1],
        )
      )
        continue;
      if (
        index === 0 &&
        /^(WORK|PROJECT|RESEARCH|LEADERSHIP|CONTACT|PROFILE|OTHER|TECHNOLOGIES|LANGUAGES)$/.test(
          m[1],
        ) &&
        line[m[1].length] !== ":"
      )
        continue;
      if (index > start) lines.push(line.slice(start, index).trim());
      lines.push(m[1]);
      start = index + m[1].length;
      if (line[start] === ":") start++;
    }
    if (line.slice(start).trim()) lines.push(line.slice(start).trim());
  }
  return lines;
}
export function months(text: string) {
  const periods = new Set<number>();
  const month = (m: string, y: string, end = false) => {
    if (!y) return new Date().getFullYear() * 12 + new Date().getMonth();
    return (
      +y * 12 +
      (m
        ? Math.max(
            0,
            "janfebmaraprmayjunjulaugsepoctnovdec".indexOf(
              lower(m.slice(0, 3)),
            ) / 3,
          )
        : end
          ? 11
          : 0)
    );
  };
  for (const line of text.split("\n")) {
    if (
      /\b(?:intern|internship|research assistant|academic project)\b/i.test(
        line,
      )
    )
      continue;
    for (const m of line.matchAll(
      /(?:([a-z]{3,9})\s+)?((?:19|20)\d\d)\s*[-–—]\s*(?:(?:([a-z]{3,9})\s+)?((?:19|20)\d\d)|present|current)/gi,
    )) {
      for (
        let i = month(m[1], m[2]);
        i <= Math.min(month(m[3], m[4], true), month("", ""));
        i++
      )
        periods.add(i);
    }
  }
  return periods.size;
}
export function parse(text: string) {
  const lines = resumeLines(text);
  const p: Row = { name: "", text };
  const buckets = new Map<Section, string[]>();
  function add(key: Section, line: string) {
    if (!line) return;
    const list = buckets.get(key) || [];
    list.push(line);
    buckets.set(key, list);
  }
  const school =
    /\b(?:university|college|polytechnic|institute of|school of|high school)\b/i;
  const degree =
    /\b(?:bachelor|master|doctorate|associate(?:'s)? (?:of|degree)|ph\.?\s?d\b|[bm]\.?\s?(?:sc|s|a|eng|tech)\b|mba\b)/i;
  const contact = /@|https?:\/\/|linkedin\.|github\.|(?:\d[ ().+-]*){7,}/i;
  let section: Section | undefined;
  let role: Section = "work";
  const content: string[] = [];
  for (const line of lines) {
    const inline = line.match(inlineHeading);
    let heading = headings.get(headingKey(inline?.[1] || line));
    // Languages is often a nested label inside a technical skills list.
    if (section === "skills" && heading === "languages" && inline)
      heading = "skills";
    if (heading) {
      section = heading;
      role = "work";
      if (!inline?.[2]) {
        if (heading === "additional") add("additional", line);
        continue;
      }
    }
    let value = inline?.[2] || line;
    if (!section && !p.name) {
      const first = value
        .split(/\s*[|•·]\s*|\t+|\s{2,}|(?=\s+\S+@\S+)/)[0]
        .trim();
      if (
        first.length <= 85 &&
        !contact.test(first) &&
        !school.test(first) &&
        !degree.test(first) &&
        !/\d/.test(first) &&
        !/^[-*•]/.test(first)
      ) {
        p.name = first.replace(/^name\s*:\s*/i, "");
        value = value.slice(first.length).replace(/^[\s|•·]+/, "");
        if (!value) continue;
      }
    }
    if (!section) {
      if (contact.test(value)) {
        add("contact", value);
        continue;
      }
      if (school.test(value) || degree.test(value)) {
        add("education", value);
        content.push(value);
        continue;
      }
    }
    let key = section || "additional";
    if (key === "work") {
      const bullet = /^[•●▪◦*–—-]/.test(value);
      if (!bullet) {
        if (/\b(?:intern(?:ship)?|co[- ]?op)\b/i.test(value))
          role = "internships";
        else if (
          /\bresearch (?:assistant|fellow|associate|student)\b/i.test(value)
        )
          role = "research";
        else if (
          /\b(?:engineer|developer|manager|analyst|designer|scientist|specialist|consultant|coordinator|director|technician|administrator)\b/i.test(
            value,
          )
        )
          role = "work";
      }
      key = role;
    }
    if (key !== "contact") content.push(value);
    add(key, value);
  }
  for (const [key, values] of buckets) p[key] = values.join("\n");
  const education: string[] = buckets.get("education") || [];
  const candidates = [...education, ...lines];
  p.university = candidates.find((x) => school.test(x)) || "";
  p.degree = candidates.find((x) => degree.test(x)) || "";
  const dated = (education.length ? education : lines).filter((l) =>
    /\b(?:graduation|graduating|expected|class of|anticipated)\b/i.test(l),
  );
  const dates = (s: string) =>
    s.match(
      /\b(?:(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?|spring|summer|fall|winter)[.,]?\s+)?(?:19|20)\d{2}\b/gi,
    );
  p.graduation =
    dates(dated.join("\n"))?.at(-1) ||
    dates(education.join("\n"))?.at(-1) ||
    "";
  p.years = +(months(p.work || "") / 12).toFixed(1);
  // Never overwrite a user's own technologies with the matching vocabulary.
  const listed = split(p.skills).map(lower);
  const extra = skills(content.join("\n")).filter(
    (s) => !listed.includes(lower(s)),
  );
  p.skills = [p.skills, extra.join(", ")].filter(Boolean).join("\n");
  return p;
}
export function career(p: Row) {
  const paths = categories.filter((_, i) =>
    patterns[i].test([p.skills, p.work, p.projects, p.titles].join(" ")),
  );
  return [
    p.years >= 5 ? "Experienced" : p.years >= 2 ? "Mid-level" : "Early career",
    "Core skills · " + (p.skills || "Add specific skills"),
    "Explore · " + (paths.join(", ") || p.titles || "Add target roles"),
    p.accomplishments || p.projects
      ? "Highlight concrete results from your projects."
      : "Add an accomplishment with a measurable result if available.",
    p.years < 2
      ? "Check new graduate, junior and internship listings weekly."
      : "Search for specialist roles and adjacent titles.",
  ];
}
export const weights = {
  skills: 30,
  experience: 20,
  projects: 15,
  education: 10,
  role: 10,
  location: 5,
  salary: 5,
  industry: 5,
};
export function age(j: Job) {
  return j.posted ? (Date.now() - Date.parse(j.posted)) / day : Infinity;
}
export const closed = (j: Job) =>
  ["Closed", "Expired", "Potentially Suspicious"].includes(j.status);
export function match(j: Job, p: Row, w: Record<string, number> = weights) {
  const matched = j.skills.filter((s) =>
      split(p.skills).some((x) => lower(x) === lower(s)),
    ),
    missing = j.skills.filter((x) => !matched.includes(x));
  const scores: Record<string, number> = {},
    warnings: string[] = [];
  const desc = j.description;
  const lines = desc.split(/[.!?\n]/);
  const optional = lines.filter((line) =>
    /\b(preferred|nice to have|bonus|a plus|optional)\b/i.test(line),
  );
  const mandatory = lines.filter(
    (line) =>
      !optional.includes(line) &&
      /\b(required|must have|must be|minimum|mandatory)\b/i.test(line),
  );
  const required = skills(mandatory.join(" ")).filter((x) =>
    j.skills.includes(x),
  );
  const preferred = skills(optional.join(" ")).filter(
    (x) => j.skills.includes(x) && !required.includes(x),
  );
  const scored = j.skills.filter((x) => !preferred.includes(x));
  const optionalExperience =
    optional.some((l) => /\d+\+? years?/i.test(l)) &&
    !mandatory.some((l) => /\d+\+? years?/i.test(l));
  const yrs = optionalExperience ? undefined : j.years;
  if (scored.length)
    scores.skills =
      scored.filter((x) => matched.includes(x)).length / scored.length;
  if (
    /senior|staff|principal|director|lead engineer/i.test(j.title) &&
    Number(p.years) < 2
  )
    warnings.push("Review seniority against your experience");
  if (yrs != null && p.years != null && p.years !== "") {
    scores.experience = yrs ? Math.min(1, +p.years / yrs) : 1;
    if (+p.years < yrs)
      warnings.push("Check " + yrs + "+ years against your " + p.years);
  }
  const project = [p.projects, p.accomplishments, p.research]
    .filter(Boolean)
    .join(" ");
  const projectSkills = skills(project);
  if (project && scored.length)
    scores.projects = Math.min(
      1,
      scored.filter((s) => projectSkills.includes(s)).length /
        Math.min(3, scored.length),
    );
  const degree = lines
    .filter((l) => !optional.includes(l))
    .join(" ")
    .match(/bachelor|master|ph\.?d/i)?.[0];
  if (degree && p.degree) scores.education = has(p.degree, degree) ? 1 : 0;
  for (const line of desc.split(/[.\n]/))
    if (
      /clearance|licen[cs]e required|authorized to work|no sponsorship|must (?:live|reside)|returning to school|graduat\w*.{0,45}20\d\d/i.test(
        line,
      )
    )
      warnings.push(line.trim().slice(0, 190));
  if (p.titles)
    scores.role = Math.max(
      0,
      ...split(p.titles).map((t) => {
        const words = lower(t).split(/[\s-]+/);
        return (
          words.filter((x) =>
            x.length <= 2
              ? lower(j.title).split(/\W+/).includes(x)
              : has(j.title, x.replace(/ing$/, "")),
          ).length / words.length
        );
      }),
    );
  const loc = [
    p.locations && j.location
      ? split(p.locations).some((t) => has(j.location, t))
      : null,
    p.mode && j.mode ? has(p.mode, j.mode) : null,
  ].filter((x) => x != null);
  if (loc.length) scores.location = loc.filter(Boolean).length / loc.length;
  if (p.salary && j.max) scores.salary = Math.min(1, j.max / +p.salary);
  if (j.industry && p.industries)
    scores.industry = +split(p.industries).some((t) => has(j.industry, t));
  if (p.graduation) {
    const year = Number(String(p.graduation).match(/20\d\d/)?.[0]);
    for (const line of warnings.slice()) {
      const years = line.match(/20\d\d/g)?.map(Number);
      if (
        year &&
        years?.length &&
        /graduat/i.test(line) &&
        (year < Math.min(...years) || year > Math.max(...years))
      ) {
        warnings.unshift("Graduation window may exclude " + year);
        scores.education = 0;
      }
    }
  }
  if (p.internship === "Not eligible" && /intern/i.test(j.title))
    warnings.push("Internship eligibility conflict");
  if (
    p.sponsorship === "Needed" &&
    /without sponsorship|no sponsorship|unable to sponsor/i.test(desc)
  )
    warnings.push("Sponsorship conflict");
  const total = Object.keys(scores).reduce((s, k) => s + w[k], 0);
  const score = total
    ? Math.round(
        (100 * Object.keys(scores).reduce((s, k) => s + w[k] * scores[k], 0)) /
          total,
      )
    : null;
  const signals = [
    j.mode === "Remote" ? "Remote reach" : "",
    j.skills.length >= 5 ? "Specialized skills" : "",
    j.mode === "On-site" ? "Local only" : "",
    j.size === "Small" ? "Small employer" : "",
  ].filter(Boolean);
  const competition =
    signals.length < 2
      ? "Unknown"
      : signals.includes("Remote reach")
        ? "Moderate"
        : "Low";
  const fresh = [1, 3, 7, 14].findIndex((t) => age(j) <= t);
  const opportunity = closed(j)
    ? 0
    : Math.min(
        100,
        Math.round(
          Math.max(
            0,
            (score || 0) * 0.58 +
              (scores.role || 0) * 12 -
              (scores.role === 0 ? 16 : 0) -
              (total < 30 ? 8 : 0) +
              (fresh < 0 ? 0 : 16 - 4 * fresh) +
              (j.contact ? 4 : 0) +
              (competition === "Low" ? 5 : 0) +
              (scores.salary || 0) * 5 +
              (/Greenhouse|Lever|Ashby/.test(j.source) ? 5 : 0) -
              (warnings.length ? 12 : 0),
          ),
        ),
      );
  return {
    ...j,
    score,
    matched,
    required,
    preferred,
    optionalExperience,
    missing,
    scores,
    warnings,
    competition,
    signals,
    opportunity,
    gem:
      (score || 0) >= 75 &&
      signals.some((t) => t !== "Remote reach") &&
      !warnings.length &&
      !closed(j),
    label:
      score === null
        ? "Limited evidence"
        : score >= 90
          ? "Excellent match"
          : score >= 80
            ? "Strong match"
            : score >= 70
              ? "Good match"
              : score >= 60
                ? "Stretch opportunity"
                : "Low match",
  };
}
export type Ranked = ReturnType<typeof match>;
export function eligible(j: Job, p: Row) {
  return (
    !split(p.excludeCompanies).some((x) => has(j.company, x)) &&
    !split(p.excludeTitles).some((x) => has(j.title, x)) &&
    (!p.maxAge || !j.posted || age(j) <= +p.maxAge) &&
    (!p.maxYears || j.years == null || j.years <= +p.maxYears) &&
    (!p.minimum || !j.max || j.max >= +p.minimum) &&
    (!p.type ||
      !j.type ||
      has(j.type.replace(/[ -]/g, ""), p.type.replace(/[ -]/g, "")))
  );
}
export function safe(s: string) {
  try {
    const u = new URL(s);
    return u.protocol === "https:" &&
      !u.username &&
      !u.password &&
      !u.port &&
      /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(u.hostname) &&
      !/\.(local|internal|localhost)$/.test(u.hostname)
      ? u.href
      : "";
  } catch {
    return "";
  }
}
export function assess(text: string, j?: Job) {
  const flags = [
    [
      /gift card|wire transfer|crypto|send money|pay.*fee|deposit.*check/i,
      "Payment request",
    ],
    [
      /ssn|social security|password|bank account|passport/i,
      "Sensitive information",
    ],
    [/immediately|urgent|within \d+ hours/i, "Urgency"],
    [
      /telegram|whatsapp|@gmail\.com|@outlook\.com/i,
      "Unofficial contact channel",
    ],
  ] as const;
  const reasons = flags
    .filter(([re]) => re.test(text))
    .map((x) => String(x[1]));
  const domain = text.match(/@([\w.-]+\.\w+)/)?.[1];
  if (
    domain &&
    j &&
    !lower(domain)
      .replace(/\W/g, "")
      .includes(lower(j.company).replace(/\W/g, ""))
  )
    reasons.push(
      "Sender domain differs from employer name. Check independently.",
    );
  return {
    reasons,
    result: reasons.some((x) => /Payment|Sensitive/.test(x))
      ? "Potential scam"
      : reasons.length || domain
        ? "Needs verification"
        : j?.status === "Verified Open" && text.trim() === j.url
          ? "Appears legitimate"
          : "Insufficient evidence",
  };
}
