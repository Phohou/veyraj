import { useState } from "react";
import { UploadCloud, ArrowRight, Check } from "lucide-react";
import { career, parse, sections, type Row } from "./core";
import { useApp, Input, set, titleCase, del } from "./ui";
const example = import.meta.env.DEV
  ? "Alex Rivera\nEducation\nBS Computer Science, Example University, May 2027\nInternships\nData science internship · Python, SQL, enterprise data integrations\nProjects\nBuilt 25+ AI agents and 41 reusable AI skills with REST APIs, Microsoft Graph API, document ingestion pipelines, retrieval-augmented generation (RAG), vector databases\nResearch\nMulti-agent AI research\nSkills\nJava, JavaScript, React, Flutter, SQL, Cloud"
  : "";
export async function extract(file: File) {
  if (file.size > 5000000) throw Error("Choose a file under 5 MB");
  const data = await file.arrayBuffer();
  const head = new TextDecoder().decode(data.slice(0, 5));
  if (/\.pdf$/i.test(file.name) && head === "%PDF-") {
    const pdf = await import("pdfjs-dist");
    pdf.GlobalWorkerOptions.workerSrc = (
      await import("pdfjs-dist/build/pdf.worker.min.mjs?url")
    ).default;
    const task = pdf.getDocument({ data });
    const doc = await task.promise;
    let text = "";
    for (let n = 1; n <= Math.min(doc.numPages, 20); n++) {
      const page = await doc.getPage(n);
      text +=
        (await page.getTextContent()).items
          .map((i) => ("str" in i ? i.str + (i.hasEOL ? "\n" : " ") : ""))
          .join("") + "\n";
    }
    await task.destroy();
    return text.trim();
  }
  if (/\.docx$/i.test(file.name) && head.startsWith("PK")) {
    const v = new DataView(data);
    let size = 0;
    for (let i = 0; i < v.byteLength - 28; i++)
      if (v.getUint32(i, true) === 0x02014b50)
        size += v.getUint32(i + 24, true);
    if (!size || size > 30000000) throw Error("Unsupported archive size");
    return (
      await (await import("mammoth")).extractRawText({ arrayBuffer: data })
    ).value;
  }
  if (/\.txt$/i.test(file.name) && !head.includes("\0")) return file.text();
  throw Error("Choose a valid PDF, DOCX or TXT file");
}
export const preferences: Record<string, string[]> = {
  titles: [],
  industries: [],
  minimum: [],
  salary: [],
  level: ["", "Student", "Entry", "Mid", "Senior", "Lead"],
  internship: ["", "Eligible", "Not eligible"],
  graduation: [],
  type: ["", "Full-time", "Part-time", "Contract", "Freelance", "Internship"],
  mode: ["", "Remote", "Hybrid", "On-site"],
  locations: [],
  relocate: ["", "Yes", "No"],
  authorization: [],
  sponsorship: ["", "Needed", "Not needed"],
  size: ["", "Small", "Medium", "Large"],
  maxYears: [],
  technologies: [],
  excludeCompanies: [],
  excludeTitles: [],
  maxAge: ["", "1", "3", "7", "14", "30"],
  competition: ["", "Low", "Moderate", "High"],
};
export function Profile() {
  const { p, save, go, db, notice, config } = useApp();
  const [step, next] = useState(0),
    [form, update] = useState<Row>(p),
    [reviewedText, setReviewedText] = useState<string>(),
    [busy, loading] = useState(false);
  function change(k: string, v: string) {
    update({ ...form, [k]: v });
  }
  async function finish() {
    const version = {
      text: form.text,
      name: (form.version || "Resume") + " v" + (db.resume_versions.length + 1),
    };
    const prefs = Object.fromEntries(
      Object.keys(preferences).map((k) => [k, form[k] || ""]),
    );
    await save(
      set("profiles", { ...form, career: career(form) }, "main"),
      set("user_preferences", prefs, "main"),
      set("resumes", version, "main"),
      set("user_skills", { skills: form.skills }, "main"),
      set("user_experience", { work: form.work, years: form.years }, "main"),
      set("resume_versions", version),
    );
    go(0);
  }
  return (
    <div className="stack narrow">
      <div className="row tabs">
        {["Resume", "Review", "Preferences", "Career profile"].map((s, i) => (
          <button
            key={s}
            disabled={i > step}
            className={step === i ? "active" : ""}
            onClick={() => next(i)}
          >
            {i + 1} {s}
          </button>
        ))}
      </div>
      {step === 0 &&
        (p.name || reviewedText) &&
        !busy &&
        form.text === (reviewedText ?? p.text) && (
          <button onClick={() => next(1)}>
            {reviewedText
              ? "Return to my edits"
              : "Edit reviewed profile and preferences"}
          </button>
        )}
      <div className="box stack">
        <h2>
          {
            [
              "Start with your resume",
              "Check your experience",
              "What are you looking for?",
              "Your career profile",
            ][step]
          }
        </h2>
        {!step ? (
          <>
            {!!db.resume_versions.length && (
              <Input
                label="Load a saved version"
                choices={["", ...db.resume_versions.map((r) => r.name)]}
                value={form.version}
                on={(v) =>
                  update({
                    ...form,
                    version: v,
                    text: db.resume_versions.find((r) => r.name === v)?.text,
                  })
                }
              />
            )}
            <label className="upload">
              <span className="upload-icon"><UploadCloud aria-hidden="true" /></span>
              <strong>Choose your resume</strong>
              <small>PDF, DOCX or TXT · up to 5 MB</small>
              <input
                type="file"
                accept=".pdf,.docx,.txt"
                disabled={busy}
                onChange={async (e) => {
                  const input = e.currentTarget;
                  const f = e.target.files?.[0];
                  if (f) {
                    loading(true);
                    try {
                      const text = await extract(f);
                      if (!text)
                        throw Error(
                          "No selectable text. Paste your resume below.",
                        );
                      change("text", text.slice(0, 50000));
                    } catch (err) {
                      input.value = "";
                      notice(String(err));
                    } finally {
                      loading(false);
                    }
                  }
                }}
              />
            </label>
            <Input
              label="Or paste resume text"
              type="area"
              value={form.text}
              on={(v) => change("text", v.slice(0, 50000))}
            />
            <small>
              Extraction stays in your browser. Saving your profile stores text
              and reviewed details in your account.
            </small>
            {config.local && (
              <button
                onClick={() =>
                  update({
                    ...form,
                    text: example,
                    titles:
                      "Software engineering, AI engineer, Data science, Machine learning, Data engineering, AI training, New grad",
                  })
                }
              >
                Use synthetic student example
              </button>
            )}
            <button
              className="primary"
              disabled={!form.text?.trim() || busy}
              onClick={() => {
                setReviewedText(form.text);
                update({
                  ...form,
                  ...Object.fromEntries(
                    Object.keys(sections).map((k) => [k, ""]),
                  ),
                  ...parse(form.text),
                });
                next(1);
              }}
            >
              {busy
                ? "Reading…"
                : reviewedText !== undefined && reviewedText === form.text
                  ? "Reanalyze and reset edits"
                  : "Analyze resume"}{" "}
              <ArrowRight />
            </button>
          </>
        ) : step < 3 ? (
          <>
            <p>
              {step === 1
                ? "Review every field. Estimated years merge overlapping dated employment. Check internship and research dates separately."
                : "Separate multiple titles, technologies and locations with commas. Salary targets use annual USD."}
            </p>
            {step === 1 && (
              <details className="resume-source">
                <summary>Compare with original resume text</summary>
                <div className="copy" tabIndex={0}>
                  {form.text}
                </div>
              </details>
            )}
            <div className={step === 1 ? "fields review-fields" : "fields"}>
              {(step === 1
                ? [
                    "name",
                    "university",
                    "degree",
                    "graduation",
                    "years",
                    ...Object.keys(sections),
                    "version",
                  ]
                : Object.keys(preferences)
              ).map((k) => (
                <Input
                  key={k}
                  label={
                    (
                      {
                        years: "Professional years",
                        graduation: "Graduation date",
                        additional: "Additional or unclassified text",
                        minimum: "Minimum salary",
                        salary: "Preferred salary",
                        maxYears: "Maximum years required",
                        maxAge: "Maximum age in days",
                        version: "Resume version name",
                      } as Row
                    )[k] || titleCase(k)
                  }
                  choices={
                    step === 2 && preferences[k]?.length
                      ? preferences[k]
                      : undefined
                  }
                  value={form[k]}
                  on={(v) => change(k, v)}
                  type={
                    k in sections
                      ? "area"
                      : ["minimum", "salary", "years", "maxYears"].includes(k)
                        ? "number"
                        : "text"
                  }
                />
              ))}
            </div>
            <button
              className="primary"
              disabled={step === 1 && !form.name?.trim()}
              onClick={() => next(step + 1)}
            >
              Continue <ArrowRight />
            </button>
          </>
        ) : (
          <>
            {career(form).map((t) => (
              <p key={t}>{t}</p>
            ))}
            <button className="primary" onClick={finish}>
              Save profile <Check />
            </button>
          </>
        )}
      </div>
      {db.generated_documents.map((d) => (
        <details className="box" key={d.id}>
          <summary>{d.name}</summary>
          <p className="copy">{d.text}</p>
          <button onClick={() => save(del("generated_documents", d.id))}>
            Delete draft
          </button>
        </details>
      ))}
    </div>
  );
}
