import { useState } from "react";
import {
  ArrowUpRight,
  Bookmark,
  Check,
  MapPin,
  ShieldCheck,
  Search,
  SlidersHorizontal,
  ArrowRight,
  Flag,
  RefreshCw,
} from "lucide-react";
import { api, Empty, Input, Link, Mark, set, useApp, titleCase } from "./ui";
import {
  age,
  categories,
  patterns,
  has,
  eligible,
  closed,
  type Ranked,
  type Row,
} from "./core";
import { Studio, Contacts } from "./studio";
export function Card({ j, compact = false }: { j: Ranked; compact?: boolean }) {
  const { track, select, selected, db } = useApp();
  const saved = db.applications.some((a) => a.jobId === j.id);
  return (
    <article
      className={"card stack " + (selected?.id === j.id ? "selected" : "")}
    >
      <div className="row">
        <Mark name={j.company} />
        <div className="grow">
          <button className="jobTitle" onClick={() => select(j)}>
            {j.title}
          </button>
          <small>{j.company}</small>
        </div>
        <em>{j.score == null ? "N/A" : j.score + "% fit"}</em>
        <button
          className="quiet"
          aria-label={saved ? "Saved" : "Save job"}
          disabled={saved}
          onClick={() => track(j)}
        >
          {saved ? <Check /> : <Bookmark />}
        </button>
      </div>
      <small>
        <MapPin />{" "}
        {[
          j.location,
          j.mode,
          j.salary || "Pay undisclosed",
          j.years != null ? j.years + "+ yrs" : "",
        ]
          .filter(Boolean)
          .join(" · ")}
      </small>
      {!compact && (
        <small>
          {j.competition} competition · {j.type || "Type unspecified"} ·{" "}
          {j.posted
            ? Math.max(0, Math.floor(age(j))) + "d ago"
            : "Date unknown"}
        </small>
      )}
      {j.source === "Adzuna" && (
        <Link className="adzuna" url="https://www.adzuna.com/">
          Adzuna
        </Link>
      )}
      {j.source === "USAJOBS" && (
        <small>
          Retrieved {j.checked.slice(0, 10)} · Unofficial, independent of OPM
        </small>
      )}
      <div className="row wrap">
        <span className={j.status === "Verified Open" ? "good" : "status"}>
          {j.status}
        </span>
        <Link url={j.url}>
          {j.source} <ArrowUpRight />
        </Link>
        <div className="grow" />
        {!closed(j) && (
          <Link url={j.url}>
            Apply <ArrowUpRight />
          </Link>
        )}
      </div>
    </article>
  );
}
export function Detail({ j }: { j: Ranked }) {
  const { track, verify, db, notice, go } = useApp();
  const saved = db.applications.some((a) => a.jobId === j.id);
  return (
    <section className="box stack detail" id="detail">
      <div className="row">
        <Mark name={j.company} />
        <div className="grow">
          <small>
            {j.company} · {j.location}
          </small>
          <h2>{j.title}</h2>
        </div>
      </div>
      <div className="row wrap">
        {!closed(j) && (
          <Link className="btn primary" url={j.url}>
            Apply via {j.source} <ArrowUpRight />
          </Link>
        )}
        <button onClick={() => (saved ? go(7) : track(j))}>
          <Bookmark />
          {saved ? "View tracker" : "Save job"}
        </button>
        <button onClick={() => verify(j)}>
          <RefreshCw />
          Verify
        </button>
      </div>
      <small>
        <ShieldCheck /> {j.status} · {new Date(j.checked).toLocaleString()}
        <br />
        {j.evidence}
      </small>
      <div className="panel stack">
        <div className="row wrap">
          <h3>
            {j.score == null ? "—" : j.score + "%"} · {j.label}
          </h3>
          <span>{j.opportunity}/100 opportunity</span>
        </div>
        {Object.entries(j.scores).map(([k, v]) => (
          <div className="row" key={k}>
            <span className="grow">{titleCase(k)}</span>
            <progress max="1" value={v} />
            {Math.round(v * 100)}%
          </div>
        ))}
        <small>
          Based on {Object.keys(j.scores).length} of 8 criteria. Missing
          evidence is excluded. Fit measures alignment only.
        </small>
        <p>
          Highlight{" "}
          {j.matched.join(", ") || "relevant experience from your resume"}.{" "}
          {j.missing.length
            ? "Review these mentions and add examples only if accurate · " +
              j.missing.join(", ")
            : ""}
        </p>
        {!!j.required.length && (
          <small>Required mentions · {j.required.join(", ")}</small>
        )}
        {(j.preferred.length > 0 || j.optionalExperience) && (
          <small>
            Preferred only ·{" "}
            {[...j.preferred, j.optionalExperience ? j.years + " years" : ""]
              .filter(Boolean)
              .join(", ")}
          </small>
        )}
        {j.warnings.map((s, i) => (
          <small className="warn" key={i}>
            Check eligibility · {s}
          </small>
        ))}
        <p>
          {j.competition} competition ·{" "}
          {j.signals.join(", ") || "Limited evidence"}. Heuristic only. No
          applicant count.
        </p>
      </div>
      <h3>Role overview</h3>
      <p>
        {[
          j.industry,
          j.type,
          j.mode,
          j.salary,
          j.years != null ? j.years + " years mentioned" : "",
        ]
          .filter(Boolean)
          .join(" · ")}
      </p>
      <details open>
        <summary>Listing excerpt</summary>
        <p>{j.description.slice(0, 1900)}</p>
        <Link url={j.url}>
          Read full listing at {j.source} <ArrowRight />
        </Link>
      </details>
      <Contacts j={j} />
      <Studio j={j} key={j.id} />
      <button
        onClick={async () => {
          await api("report", { id: j.id });
          notice("Reported for review");
        }}
      >
        <Flag />
        Report listing
      </button>
    </section>
  );
}
export function Discover({ page }: { page: number }) {
  const { jobs, p, selected, query, save } = useApp();
  const [q, search] = useState(query),
    [filters, show] = useState(false),
    [f, change] = useState<Row>({});
  const rows = jobs.filter(
    (j) =>
      (f.all || eligible(j, p)) &&
      (page !== 5 || j.mode === "Remote") &&
      (page !== 4 || j.gem) &&
      (page !== 3 || (j.score || 0) >= 80) &&
      (!f.category || patterns[categories.indexOf(f.category)].test(j.title)) &&
      (!q || has([j.title, j.company, j.location, j.skills].join(" "), q)) &&
      (!f.mode || j.mode === f.mode) &&
      (!f.status || j.status === f.status) &&
      (!f.source || j.source === f.source) &&
      (!f.days || age(j) <= +f.days) &&
      (!f.fit || Number(j.score) >= +f.fit) &&
      (!f.salary || Number(j.max) >= +f.salary) &&
      (!f.years || (j.years != null && j.years <= +f.years)) &&
      (!f.location || has(j.location, f.location)) &&
      (!f.type || has(j.type, f.type)) &&
      (!f.competition || j.competition === f.competition) &&
      (!closed(j) || f.status),
  );
  if (page === 3 || f.sort === "Fit")
    rows.sort((a, b) => Number(b.score) - Number(a.score));
  if (f.sort === "Newest") rows.sort((a, b) => age(a) - age(b));
  const job = rows.find((j) => j.id === selected?.id) || rows[0];
  return (
    <div className="stack">
      <div className="row wrap">
        <div className="search grow">
          <Search />
          <input
            placeholder="Title, company, skill or location"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
        </div>
        <button onClick={() => show(!filters)}>
          <SlidersHorizontal />
          Filters
        </button>
        <button
          disabled={!q}
          onClick={() => save(set("saved_searches", { term: q }, q))}
        >
          Save search
        </button>
      </div>
      {filters && (
        <div className="box fields">
          {Object.entries({
            category: categories,
            source: [...new Set(jobs.map((j) => j.source))],
            location: null,
            mode: ["Remote", "Hybrid", "On-site"],
            type: null,
            days: ["1", "3", "7", "14"],
            status: [
              "Verified Open",
              "Likely Open",
              "Verification Required",
              "Closed",
              "Expired",
              "Potentially Suspicious",
            ],
            fit: ["60", "70", "80", "90"],
            salary: null,
            years: null,
            competition: ["Unknown", "Low", "Moderate", "High"],
            sort: ["Best opportunities", "Newest", "Fit"],
          }).map(([k, choices]) => (
            <Input
              key={k}
              label={titleCase(k)}
              value={f[k]}
              choices={choices ? ["", ...choices] : undefined}
              on={(v) => change({ ...f, [k]: v })}
            />
          ))}
          <button onClick={() => change({ all: !f.all })}>
            {f.all ? "Use preferences" : "Ignore preferences"}
          </button>
          <button onClick={() => change({})}>Clear filters</button>
        </div>
      )}
      {page === 5 && (
        <details className="box">
          <summary>Explore remote AI training platforms</summary>
          <p>
            Project and freelance programs. Availability, acceptance, hours and
            earnings vary. Check the official sites for current openings.
          </p>
          <div className="row wrap">
            {Object.entries({
              DataAnnotation: "www.dataannotation.tech",
              Outlier: "outlier.ai",
              "Handshake AI": "joinhandshake.com/ai/",
              Alignerr: "www.alignerr.com",
              Mindrift: "mindrift.ai",
              Mercor: "mercor.com",
              "TELUS Digital": "www.telusdigital.com/careers/ai-community",
              RWS: "community.rws.com/community-hub/resources/rws-services-train-ai-others/trainai/w/faq/6805/recruiting-process",
            }).map(([name, url]) => (
              <Link key={name} url={"https://" + url}>
                {name}
              </Link>
            ))}
          </div>
        </details>
      )}
      <small>
        {rows.length} roles ·{" "}
        {page === 4
          ? "Strong specialist or local matches with fewer flagged barriers"
          : "Ranked by " +
            (page === 3 ? "fit" : f.sort || "best opportunities")}{" "}
        · Shared job index
      </small>
      {job ? (
        <div className="split">
          <div className="results stack">
            {rows.map((j) => (
              <Card j={j} key={j.id} />
            ))}
          </div>
          <Detail j={job} />
        </div>
      ) : (
        <Empty>
          No matches yet. Try broader filters or check back after the next sync.
        </Empty>
      )}
    </div>
  );
}
