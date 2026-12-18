import { type Ranked, type Row, stages } from "./core";
export const tools = [
  "search_jobs",
  "search_web",
  "analyze_resume",
  "match_resume_to_job",
  "verify_job",
  "find_recruiters",
  "research_company",
  "estimate_salary",
  "save_job",
  "update_application",
  "generate_cover_letter",
  "generate_outreach",
  "compare_jobs",
  "analyze_skill_gaps",
  "prepare_interview",
] as const;
export type Tool = (typeof tools)[number];
export function route(query: string, web: boolean): Tool {
  if (web) return "search_web";
  const rules: [RegExp, Tool][] = [
    [/^(save|bookmark)\b/i, "save_job"],
    [/^(update|move|mark)\b/i, "update_application"],
    [/verify|still open|check (?:all|my|saved)/i, "verify_job"],
    [/compare/i, "compare_jobs"],
    [/cover letter/i, "generate_cover_letter"],
    [/outreach|message to|follow.?up message/i, "generate_outreach"],
    [/recruiter|hiring manager/i, "find_recruiters"],
    [/interview (?:prep|question)|prepare.*interview/i, "prepare_interview"],
    [/skill gap/i, "analyze_skill_gaps"],
    [/salary|compensation/i, "estimate_salary"],
    [/research (?:the )?company/i, "research_company"],
    [/match (?:my )?resume to/i, "match_resume_to_job"],
    [/^(analyze|review|assess).*resume/i, "analyze_resume"],
  ];
  return rules.find(([r]) => r.test(query))?.[1] || "search_jobs";
}
export function answer(op: Tool, j: Ranked, p: Row) {
  switch (op) {
    case "match_resume_to_job":
      return [
        j.label,
        ...j.warnings,
        "Shared skills · " + j.matched.join(", "),
      ].join("\n");
    case "analyze_resume":
      return p.career.join("\n");
    case "analyze_skill_gaps":
      return (
        "Review these mentions · " +
        (j.missing.join(", ") || "No additional keywords extracted")
      );
    case "estimate_salary":
      return j.salary
        ? "Published range · " + j.salary
        : "No published range found. Check the employer listing.";
    case "research_company":
      return [
        j.company,
        j.industry,
        j.location,
        j.description.slice(0, 350),
      ].join("\n");
    case "compare_jobs":
      return "Check Compare under two or more listings.";
    case "save_job":
      return "Confirm with the bookmark on the role you want to save.";
    case "update_application":
      return "Select a stage below to open your tracker. Confirm any submission there.";
    default:
      return "";
  }
}
export const requestedStage = (q: string) =>
  stages.find((s) => q.toLowerCase().includes(s.toLowerCase()));
