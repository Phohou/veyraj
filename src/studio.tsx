import { useState } from "react";
import { Sparkles, Copy, Download, ArrowUp } from "lucide-react";
import { useApp, api, Link, Input, download, set, Empty } from "./ui";
import {
  assess,
  age,
  lower,
  closed,
  eligible,
  has,
  type Ranked,
  type Row,
} from "./core";
import { answer, route, requestedStage } from "./tools";
import { Card } from "./jobs";
export const formats = [
  "Connection request",
  "Recruiter message",
  "Cold email",
  "Application follow-up",
  "Interview thank-you",
  "Referral request",
  "Cover letter",
  "Resume suggestions",
  "Resume bullet",
  "Application answer",
  "Why this company?",
  "Why this position?",
  "Tell me about yourself",
  "STAR response",
  "Technical study guide",
  "Behavioral interview",
  "Resume analysis",
];
export function draft(
  j: Ranked,
  p: Row,
  kind: string,
  tone: string,
  question = "",
) {
  const proof = String(
    p.accomplishments ||
      p.projects ||
      p.work ||
      p.internships ||
      p.skills ||
      "",
  ).split("\n")[0];
  const skills = j.matched.slice(0, 4).join(", ");
  const role = j.title + " at " + j.company;
  const hello =
    (
      {
        Professional: "Dear",
        Conversational: "Hey",
        Natural: "Hi",
        Concise: "Hello",
        Enthusiastic: "Hi",
      } as Row
    )[tone] +
    " " +
    (j.contact || "hiring team") +
    ",\n\n";
  const line =
    (tone === "Enthusiastic" ? "I’m excited about " : "I’m interested in ") +
    role +
    ". " +
    (skills ? "I bring experience with " + skills + ". " : "");
  const intro =
    hello + line + (tone === "Concise" ? "" : "\n" + proof + "\n") + "\n";
  const answers = [
    hello + line + "Could we connect?",
    intro + "Could you share what the team is prioritizing?",
    "Subject: " +
      role +
      "\n\n" +
      intro +
      "Would you be open to a brief conversation?",
    hello +
      "I’m following up on my application for " +
      role +
      ". Could you share the next steps?",
    hello +
      "Thank you for speaking with me about " +
      role +
      ". I appreciated your time and look forward to the next steps.",
    intro +
      "Would you feel comfortable referring me or pointing me to the right person?",
    intro +
      "I would welcome the chance to bring that background to " +
      j.company +
      " and discuss how it fits your team’s needs.\n\nThank you for your consideration,\n" +
      p.name,
    "Lead with " +
      (skills || proof) +
      ". Check these job keywords against your evidence before adding them: " +
      j.missing.join(", "),
    "• " + proof,
    question + "\n" + line + proof,
    "I’m drawn to the opportunity to work on " +
      j.title +
      " at " +
      j.company +
      ". " +
      proof,
    line + proof,
    "I’m " + p.name + ". " + proof + "\n" + line,
    "Situation · [context]\nTask · [your goal]\nAction · " +
      proof +
      "\nResult · [verified outcome]",
    j.skills
      .map(
        (x) => "Explain " + x + ", outline trade-offs and practice an example.",
      )
      .join("\n") ||
      "Review the requirements with an example from your background.",
    "Describe a challenge in this work: " +
      proof +
      "\nHow did you handle disagreement? What did you learn?",
    (p.career || []).join("\n") + "\nGaps to check · " + j.missing.join(", "),
  ];
  return answers[formats.indexOf(kind)] || intro;
}
export function Contacts({ j }: { j: Ranked }) {
  return (
    <div className="stack">
      <h3>Recruiting contacts</h3>
      {j.contact ? (
        <p>
          {j.contact} · {j.company} · Unverified lead · Medium confidence ·
          Title unconfirmed · {j.checked.slice(0, 10)}{" "}
          <Link url={j.url}>Posting evidence</Link>
        </p>
      ) : (
        <small>
          No named recruiter confirmed. Try a targeted public search.
        </small>
      )}
      <div className="row wrap">
        {[
          "University Recruiter",
          "Technical Recruiter",
          "Talent Acquisition",
          "Hiring posts",
        ].map((t, i) => (
          <Link
            key={t}
            className="btn"
            url={
              "https://www.google.com/search?q=" +
              encodeURIComponent(
                "site:linkedin.com/" +
                  (i === 3 ? "posts" : "in") +
                  ' "' +
                  j.company +
                  '" "' +
                  (i === 3 ? j.title + '" "hiring' : t) +
                  '"',
              )
            }
          >
            {t}
          </Link>
        ))}
      </div>
    </div>
  );
}
export function Studio({
  j,
  initial = formats[6],
}: {
  j: Ranked;
  initial?: string;
}) {
  const { p, save, config, notice } = useApp(),
    [kind, K] = useState(initial),
    [tone, T] = useState("Professional"),
    [text, D] = useState(""),
    [q, Q] = useState(""),
    [provider, P] = useState("Local template"),
    [source, S] = useState(""),
    [busy, B] = useState(false);
  const evidence = [
    p.accomplishments,
    p.projects,
    p.work,
    p.internships,
    p.skills,
  ]
    .filter(Boolean)
    .join("\n")
    .slice(0, 2800);
  async function write() {
    B(true);
    try {
      const ai =
        provider === "Local template"
          ? null
          : await api("ai", {
              provider,
              consent: true,
              task: [kind, tone, q].join(" ").slice(0, 500),
              evidence: (
                j.title +
                " · " +
                j.company +
                " · " +
                j.skills.join(", ") +
                "\n" +
                evidence
              ).slice(0, 4000),
            });
      S(ai?.text ? ai.provider : "Local template");
      D(ai?.text || draft(j, p, kind, tone, q));
    } finally {
      B(false);
    }
  }
  return (
    <div className="stack">
      <h3>
        <Sparkles /> Application studio
      </h3>
      <div className="fields">
        <Input label="Document" choices={formats} value={kind} on={K} />
        <Input
          label="Tone"
          value={tone}
          on={T}
          choices={[
            "Professional",
            "Natural",
            "Concise",
            "Enthusiastic",
            "Conversational",
          ]}
        />
      </div>
      {kind === "Application answer" && (
        <Input label="Question" value={q} on={Q} />
      )}
      <details>
        <summary>Resume evidence available</summary>
        <p className="copy">{evidence}</p>
      </details>
      <Input
        label="Provider"
        value={provider}
        on={P}
        choices={[
          "Local template",
          "Free",
          ...(config.enhanced ? ["OpenAI"] : []),
        ]}
      />
      {provider !== "Local template" && (
        <small>
          By choosing Generate you consent to sending the evidence above and
          role to{" "}
          {provider === "Free"
            ? config.local
              ? "local Ollama if configured"
              : "Cloudflare Workers AI"
            : "OpenAI (paid)"}
          .
        </small>
      )}
      <button disabled={busy} onClick={write}>
        {busy ? "Drafting…" : "Generate draft"}
      </button>
      {text && (
        <>
          <Input
            label={source + " · Review before using"}
            type="area"
            value={text}
            on={D}
          />
          <small>{text.length} characters</small>
          <div className="row wrap">
            <button
              onClick={() =>
                save(
                  set("generated_documents", {
                    name: kind + " · " + j.company,
                    text,
                    job: j.id,
                  }),
                )
              }
            >
              Save draft
            </button>
            <button
              onClick={async () => {
                await navigator.clipboard.writeText(text);
                notice("Copied");
              }}
            >
              <Copy />
              Copy
            </button>
            <button onClick={() => download(kind + ".txt", text)}>
              <Download />
              Download
            </button>
          </div>
        </>
      )}
    </div>
  );
}
export function Research({ prep = false }: { prep?: boolean }) {
  const { jobs, selected, notice, save, db } = useApp(),
    [id, pick] = useState(selected?.id || ""),
    [text, edit] = useState(""),
    [link, L] = useState("");
  const j = jobs.find((j) => j.id === id) || jobs[0],
    result = assess(text, j);
  return (
    <div className="stack narrow">
      {j && (
        <>
          <div className="box stack">
            <label>
              Role
              <select value={j.id} onChange={(e) => pick(e.target.value)}>
                {jobs.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.title} · {x.company}
                  </option>
                ))}
              </select>
            </label>
            <Link url={j.url}>
              {j.source} · {j.status}
            </Link>
            {!prep && (
              <>
                <Contacts j={j} />
                <Input label="Public LinkedIn profile" value={link} on={L} />
                <button
                  disabled={
                    !/^https:\/\/(www\.)?linkedin\.com\/in\/[\w%-]+\/?$/.test(
                      link,
                    )
                  }
                  onClick={() =>
                    save(
                      set("recruiter_interactions", {
                        job: j.id,
                        link,
                        date: new Date().toISOString(),
                      }),
                    )
                  }
                >
                  Save unverified lead
                </button>
                {db.recruiter_interactions
                  .filter((r) => r.job === j.id)
                  .map((r) => (
                    <Link key={r.id} url={r.link}>
                      Unverified lead · User provided · {r.date.slice(0, 10)}
                    </Link>
                  ))}
              </>
            )}
          </div>
          <div className="box">
            <Studio
              j={j}
              key={j.id}
              initial={prep ? formats[14] : formats[0]}
            />
          </div>
        </>
      )}
      {!prep && (
        <div className="box stack">
          <h2>Check a recruiter message</h2>
          <Input label="Message or link" type="area" value={text} on={edit} />
          <label>
            Screenshot OCR
            <input
              type="file"
              accept="image/png,image/jpeg"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (
                  !f ||
                  !["image/png", "image/jpeg"].includes(f.type) ||
                  f.size > 4000000
                )
                  return notice("Choose PNG or JPEG under 4 MB");
                notice("Reading image…");
                const ocr = await import("tesseract.js");
                edit((await ocr.recognize(f, "eng")).data.text);
              }}
            />
          </label>
          <h3>{result.result}</h3>
          <p>{result.reasons.join(" · ")}</p>
          <small>
            Sender unverified. An open role does not establish identity. Confirm
            through an independent company contact.
          </small>
        </div>
      )}
      {!j && <Empty>No indexed roles yet.</Empty>}
    </div>
  );
}
export function searchJobs(jobs: Ranked[], query: string, p: Row, apps: Row[]) {
  const q = lower(query),
    salary = q.match(/\$([\d,]+)(k)?/),
    hours = q.match(/(\d+) hours/),
    years = q.match(/(less than |under |up to |to )(\d+) years/),
    where = q.match(/(?:in|outside) ([a-z ]+?)(?: paying| with| that|$)/);
  const terms = q
    .replace(/[^a-z0-9 ]/g, " ")
    .split(" ")
    .filter((x) =>
      [
        "ai",
        "software",
        "engineering",
        "engineer",
        "python",
        "training",
        "data",
        "science",
        "machine",
        "learning",
        "developer",
        "evaluation",
        "analyst",
        "design",
        "marketing",
        "product",
        "sales",
        "java",
        "react",
      ].includes(x),
    );
  if (
    !terms.length &&
    !/\b(job|jobs|find|role|roles|remote|opportunities|similar|posted|positions)\b/.test(
      q,
    ) &&
    q
  )
    terms.push(q);
  const history = apps
    .filter((a) => a.interview)
    .flatMap((a) => lower(a.title).split(" "));
  return jobs
    .filter(
      (j) =>
        eligible(j, p) &&
        !closed(j) &&
        (!q.includes("remote") || j.mode === "Remote") &&
        (!salary ||
          Number(j.max) >=
            Number(salary[1].replaceAll(",", "")) * (salary[2] ? 1000 : 1)) &&
        (!hours || age(j) * 24 <= +hours[1]) &&
        (!years ||
          (j.years != null &&
            j.years <= +years[2] - (/less|under/.test(years[1]) ? 1 : 0))) &&
        (!where || has(j.location, where[1]) !== q.includes("outside")) &&
        (!/entry|new grad/.test(q) ||
          !(/senior|lead|staff/i.test(j.title) || Number(j.years) > 2)) &&
        (!q.includes("similar") || history.some((t) => has(j.title, t))) &&
        terms.every((t) =>
          has([j.title, j.skills, j.company].join(" "), t.replace(/ing$/, "")),
        ),
    )
    .slice(0, Math.min(30, Number(q.match(/find (?:me )?(\d+)/)?.[1] || 8)));
}
export function Chat() {
  const { jobs, p, config, query, track, db, save, verify, go, selected } =
    useApp();
  const [q, Q] = useState(query),
    [busy, B] = useState(false),
    [web, W] = useState(false),
    [chosen, C] = useState<string[]>([]);
  async function ask() {
    if (!q.trim()) return;
    B(true);
    try {
      let rows = searchJobs(jobs, q, p, db.applications),
        text = "",
        provider = "Indexed jobs",
        sources = [];
      const tool = route(q, web);
      const previous = jobs.filter((j) =>
        db.chat_messages[0]?.ids.includes(j.id),
      );
      const job =
        jobs.find((j) => has(q, j.company) || has(q, j.title)) ||
        selected ||
        previous[0] ||
        jobs[0];
      if (tool === "search_web") {
        const r = await api("ai", {
          provider: "OpenAI",
          web: true,
          consent: true,
          task: q,
          evidence: "",
        });
        text = r.text || "Live research unavailable. Showing indexed matches.";
        provider = r.text ? r.provider : provider;
        sources = r.sources || [];
        if (r.text) rows = [];
      } else if (tool === "verify_job" && /saved|application/i.test(q)) {
        rows = [];
        for (const a of db.applications.slice(0, 10)) {
          const r = await verify(a);
          text += a.title + " · " + r.status + "\n";
        }
        text ||= "No saved jobs";
        provider = "Listing checks · up to 10";
      } else if (tool !== "search_jobs" && tool !== "find_recruiters" && job) {
        rows = [job];
        if (tool === "verify_job") {
          const result = await verify(job);
          text = result.status + " " + result.evidence;
          provider = "Listing check";
        } else if (
          tool === "generate_cover_letter" ||
          tool === "generate_outreach" ||
          tool === "prepare_interview"
        ) {
          text = draft(
            job,
            p,
            formats[
              tool === "generate_cover_letter"
                ? 6
                : tool === "generate_outreach"
                  ? 1
                  : 14
            ],
            "Professional",
          );
          provider = "Local template";
        } else {
          text = answer(tool, job, p);
          if (tool === "compare_jobs")
            rows = previous.length > 1 ? previous : jobs.slice(0, 4);
          if (tool === "update_application")
            text =
              "Open Applications and select " +
              (requestedStage(q) || "the desired stage") +
              ". Changes require your confirmation.";
        }
      } else if (tool === "find_recruiters") {
        rows = jobs.filter((j) => j.contact).slice(0, 8);
        text =
          "Posting mentions only. Open Recruiters for targeted public searches.";
      }
      await save(
        set("chat_messages", {
          tool,
          q,
          provider,
          text:
            text ||
            rows.length +
              " results from the shared index. Refine filters in Discover Jobs.",
          sources,
          ids: rows.map((j) => j.id),
        }),
      );
      Q("");
    } finally {
      B(false);
    }
  }
  return (
    <div className="narrow stack">
      <div className="box stack">
        <h2>
          <Sparkles /> What are you looking for?
        </h2>
        <small>
          Using {p.name}’s profile · {p.skills}
        </small>
        <div className="row wrap">
          {[
            "Find remote jobs",
            "Jobs posted in the last 48 hours",
            "Find jobs similar to interviews",
            "Check saved applications",
          ].map((t) => (
            <button key={t} onClick={() => Q(t)}>
              {t}
            </button>
          ))}
        </div>
        <div className="search">
          <input
            maxLength={500}
            value={q}
            onChange={(e) => Q(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !busy) ask();
            }}
            placeholder="Find entry-level software jobs…"
          />
          <button
            className="primary"
            disabled={busy}
            aria-label="Search jobs"
            onClick={ask}
          >
            <ArrowUp />
          </button>
        </div>
        {config.enhanced && (
          <label>
            <input
              type="checkbox"
              checked={web}
              onChange={(e) => W(e.target.checked)}
            />{" "}
            Send query to paid OpenAI live web search
          </label>
        )}
        {busy && <p>Searching…</p>}
      </div>
      {chosen.length > 1 && (
        <div className="box">
          {jobs
            .filter((j) => chosen.includes(j.id))
            .map((j) => (
              <p key={j.id}>
                {j.title} · {j.score}% · {j.salary || "Pay unknown"} ·{" "}
                {j.missing.join(", ")} missing
              </p>
            ))}
        </div>
      )}
      {db.chat_messages.map((m) => {
        const list = jobs.filter((j) => m.ids.includes(j.id));
        return (
          <div className="box stack" key={m.id}>
            <h3>{m.q}</h3>
            <small>{m.provider} · Saved response</small>
            {m.tool === "update_application" && (
              <button onClick={() => go(7)}>Open applications</button>
            )}
            <p className="copy">{m.text}</p>
            {m.sources.map((a: Row, i: number) => (
              <Link key={i} url={a.url}>
                {a.title}
              </Link>
            ))}
            {!!list.length && (
              <button onClick={() => track(...list)}>Save all results</button>
            )}
            {list.map((j) => (
              <div key={j.id}>
                <Card j={j} />
                {m.tool === "find_recruiters" && <Contacts j={j} />}
                <label>
                  <input
                    type="checkbox"
                    checked={chosen.includes(j.id)}
                    onChange={(e) =>
                      C(
                        e.target.checked
                          ? [...chosen, j.id]
                          : chosen.filter((id) => id !== j.id),
                      )
                    }
                  />{" "}
                  Compare
                </label>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
