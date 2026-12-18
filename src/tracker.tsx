import { useState } from "react";
import Papa from "papaparse";
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { type Row, today, day, stages, safe, has } from "./core";
import {
  api,
  Empty,
  set,
  del,
  Input,
  Link,
  useApp,
  titleCase,
  download,
} from "./ui";
export const fields = [
  "company",
  "title",
  "stage",
  "url",
  "jobId",
  "location",
  "mode",
  "salary",
  "years",
  "score",
  "competition",
  "contacts",
  "saved",
  "applied",
  "assessment",
  "interview",
  "followUp",
  "notes",
  "version",
  "coverLetter",
  "status",
  "checked",
  "nextAction",
  "category",
];
const dates = ["saved", "applied", "assessment", "interview", "followUp"];
export function csv(rows: Row[]) {
  return Papa.unparse(
    { fields, data: rows.map((r) => fields.map((k) => r[k] ?? "")) },
    { escapeFormulae: true },
  );
}
export function parseCSV(s: string): Row[] {
  return Papa.parse<Row>(s, { header: true, skipEmptyLines: true })
    .data.filter(
      (r) =>
        r.title &&
        r.company &&
        (!r.url || safe(r.url)) &&
        stages.includes(r.stage || "Interested"),
    )
    .map((r) => ({
      ...Object.fromEntries(fields.map((k) => [k, r[k] || ""])),
      stage: r.stage || "Interested",
      saved: r.saved || today(),
      id: crypto.randomUUID(),
    }));
}
export function Analytics({ mini = false }: { mini?: boolean }) {
  const { db } = useApp();
  const rows = db.applications.filter((a) => a.applied),
    events = db.application_events;
  const data = Array.from({ length: 8 }, (_, i) => {
    const start = new Date(Date.now() - (7 - i) * 7 * day);
    start.setUTCDate(start.getUTCDate() - start.getUTCDay());
    start.setUTCHours(0, 0, 0, 0);
    return {
      week: start.toISOString().slice(5, 10),
      applications: rows.filter(
        (a) =>
          Date.parse(a.applied) >= +start &&
          Date.parse(a.applied) < +start + 7 * day,
      ).length,
    };
  });
  const rate = (r: Row[]) =>
    rows.length ? Math.round((r.length * 100) / rows.length) + "%" : "—";
  const reached = (a: Row, lo: number, hi: number) =>
    [a, ...events.filter((e) => e.application === a.id)].some(
      (e) => stages.indexOf(e.stage) >= lo && stages.indexOf(e.stage) <= hi,
    );
  const delays = rows
    .map(
      (a) =>
        events
          .filter(
            (e) =>
              e.application === a.id &&
              stages.indexOf(e.stage) >= 4 &&
              e.date >= a.applied,
          )
          .map((e) => (Date.parse(e.date) - Date.parse(a.applied)) / day)
          .sort((a, b) => a - b)[0],
    )
    .filter(Number.isFinite);
  return (
    <div className="box stack">
      <h3>Application activity</h3>
      <small>{rows.length} submitted · Last 8 weeks</small>
      <div style={{ height: 175 }}>
        <ResponsiveContainer
          width="100%"
          height="100%"
          minWidth={1}
          initialDimension={{ width: 300, height: 175 }}
        >
          <AreaChart data={data}>
            <XAxis
              dataKey="week"
              fontSize={11}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip />
            <Area
              dataKey="applications"
              stroke="#3168fa"
              fill="#dce8ff"
              strokeWidth={2}
              type="monotone"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      {!mini && (
        <>
          <p>
            Response {rate(rows.filter((a) => reached(a, 4, 11)))} · Assessment{" "}
            {rate(rows.filter((a) => reached(a, 5, 5)))} · Interview{" "}
            {rate(rows.filter((a) => reached(a, 6, 10)))} · Offer{" "}
            {rate(rows.filter((a) => reached(a, 9, 10)))}
          </p>
          <small>
            Average to first recorded response ·{" "}
            {delays.length
              ? (delays.reduce((a, b) => a + b, 0) / delays.length).toFixed(1) +
                " days"
              : "—"}
          </small>
          {["category", "version"].map((k) => (
            <div key={k}>
              Interviews by {k}
              {[...new Set(rows.map((a) => a[k] || "Unspecified"))].map((s) => {
                const g = rows.filter((a) => (a[k] || "Unspecified") === s);
                return (
                  <p key={s}>
                    {s} · {g.filter((a) => reached(a, 6, 10)).length}/{g.length}
                  </p>
                );
              })}
            </div>
          ))}
        </>
      )}
    </div>
  );
}
export function Tracker() {
  const { db, save, verify, notice } = useApp();
  const [view, V] = useState("Table"),
    [edit, E] = useState<Row | null>(null),
    [q, Q] = useState(""),
    [stage, S] = useState(""),
    [sort, O] = useState("saved"),
    [reverse, R] = useState(true),
    [chosen, C] = useState<string[]>([]),
    [date, D] = useState(new Date());
  const rows = db.applications
    .filter(
      (a) =>
        !!a.archive === (view === "Archived") &&
        (!stage || stage === a.stage) &&
        has(a.title + " " + a.company, q),
    )
    .sort(
      (a, b) =>
        String(a[sort] || "").localeCompare(String(b[sort] || ""), undefined, {
          numeric: true,
        }) * (reverse ? -1 : 1),
    );
  async function commit(items: Row[]) {
    if (items.some((a) => !a.title || !a.company || (a.url && !safe(a.url))))
      return notice("Enter title, company and a valid HTTPS link if available");
    if (
      items.some((a) => {
        const old = db.applications.find((b) => b.id === a.id);
        return (
          (!old?.applied && a.stage === "Applied") ||
          (a.applied && a.applied !== old?.applied)
        );
      }) &&
      !confirm("Confirm these applications were submitted?")
    )
      return;
    await save(
      ...items.flatMap((a) => {
        const row = {
          ...a,
          applied: a.applied || (a.stage === "Applied" ? today() : ""),
        };
        return [
          set("applications", row),
          set("application_events", {
            application: a.id,
            stage: a.stage,
            date: today(),
          }),
          a.interview
            ? set("interviews", { date: a.interview, title: a.title }, a.id)
            : del("interviews", a.id),
          a.assessment || a.followUp
            ? set(
                "reminders",
                { assessment: a.assessment, followUp: a.followUp },
                a.id,
              )
            : del("reminders", a.id),
        ];
      }),
    );
    E(null);
    C([]);
  }
  const month = date.getMonth(),
    year = date.getFullYear(),
    offset = new Date(year, month, 1).getDay();
  return (
    <div className="stack">
      <div className="row wrap tabs">
        {["Table", "Board", "Calendar", "Archived", "Analytics"].map((t) => (
          <button
            className={view === t ? "active" : ""}
            key={t}
            onClick={() => V(t)}
          >
            {t}
          </button>
        ))}
        <div className="grow" />
        <button
          className="primary"
          onClick={() =>
            E({ id: crypto.randomUUID(), saved: today(), stage: "Interested" })
          }
        >
          <Plus />
          Add application
        </button>
      </div>
      {edit && (
        <div className="box stack">
          <h3>{edit.title || "Add a role"}</h3>
          <div className="row wrap">
            <button
              disabled={!edit.url}
              onClick={async () => {
                const j = await api("verify", { url: edit.url });
                E({ ...edit, ...j, id: edit.id, jobId: j.id || edit.jobId });
                notice(j.evidence);
              }}
            >
              Import from URL
            </button>
            <button onClick={() => E(null)}>Cancel</button>
            <button className="primary" onClick={() => commit([edit])}>
              Save application
            </button>
          </div>
          <div className="fields">
            {fields.map((k) => (
              <Input
                key={k}
                label={k === "url" ? "Job URL" : titleCase(k)}
                value={edit[k]}
                choices={k === "stage" ? stages : undefined}
                type={
                  dates.includes(k)
                    ? "date"
                    : ["notes", "coverLetter"].includes(k)
                      ? "area"
                      : "text"
                }
                on={(v) => E({ ...edit, [k]: v })}
              />
            ))}
          </div>
          <h3>History</h3>
          {db.application_events
            .filter((e) => e.application === edit.id)
            .map((e) => (
              <small key={e.id}>
                {e.date} · {e.stage}
              </small>
            ))}
          <div className="row wrap">
            <button onClick={() => E(null)}>Cancel</button>
            <button
              onClick={() => commit([{ ...edit, archive: !edit.archive }])}
            >
              {edit.archive ? "Restore" : "Archive"}
            </button>
            <button className="primary" onClick={() => commit([edit])}>
              Save application
            </button>
          </div>
        </div>
      )}
      {view === "Analytics" ? (
        <Analytics />
      ) : (
        <>
          <div className="row wrap">
            <input
              className="grow"
              placeholder="Search applications"
              value={q}
              onChange={(e) => Q(e.target.value)}
            />
            <select
              aria-label="Stage filter"
              value={stage}
              onChange={(e) => S(e.target.value)}
            >
              <option value="">All stages</option>
              {stages.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <button onClick={() => download("applications.csv", csv(rows))}>
              Export CSV
            </button>
            <label className="btn">
              Import CSV
              <input
                hidden
                type="file"
                accept=".csv"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file || file.size > 650000)
                    return notice("Choose a CSV below 650 KB");
                  const items = parseCSV(await file.text());
                  if (!items.length || items.length > 75)
                    return notice("Import 1–75 valid rows");
                  await commit(items);
                }}
              />
            </label>
          </div>
          {!!chosen.length && (
            <select
              aria-label="Bulk update"
              value=""
              onChange={(e) =>
                commit(
                  rows
                    .filter((a) => chosen.includes(a.id))
                    .map((a) => ({ ...a, stage: e.target.value })),
                )
              }
            >
              <option disabled value="">
                Update selected
              </option>
              {stages.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          )}
          {view === "Board" ? (
            <div className="board">
              {stages.map((s) => (
                <div
                  key={s}
                  data-stage={s}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    const a = rows.find(
                      (a) => a.id === e.dataTransfer.getData("text"),
                    );
                    if (a) commit([{ ...a, stage: s }]);
                  }}
                >
                  <h4>{s}</h4>
                  {rows
                    .filter((a) => a.stage === s)
                    .map((a) => (
                      <button
                        draggable
                        onDragStart={(e) =>
                          e.dataTransfer.setData("text", a.id)
                        }
                        key={a.id}
                        onClick={() => E(a)}
                      >
                        {a.company} · {a.title}
                      </button>
                    ))}
                </div>
              ))}
            </div>
          ) : view === "Calendar" ? (
            <div className="box stack">
              <div className="row">
                <button
                  aria-label="Previous month"
                  onClick={() => D(new Date(year, month - 1, 1))}
                >
                  <ChevronLeft />
                </button>
                {date.toLocaleString("en", { month: "long", year: "numeric" })}
                <button
                  aria-label="Next month"
                  onClick={() => D(new Date(year, month + 1, 1))}
                >
                  <ChevronRight />
                </button>
              </div>
              <div className="calendar">
                {"SMTWTFS".split("").map((v, i) => (
                  <strong key={i}>{v}</strong>
                ))}
                {Array.from(
                  { length: offset + new Date(year, month + 1, 0).getDate() },
                  (_, i) => {
                    const n = i - offset + 1,
                      day = new Date(Date.UTC(year, month, n))
                        .toISOString()
                        .slice(0, 10);
                    return (
                      <div key={i}>
                        {n > 0 && (
                          <>
                            {n}
                            {rows.map((a) =>
                              dates.slice(1).map(
                                (k) =>
                                  a[k] === day && (
                                    <button key={a.id + k} onClick={() => E(a)}>
                                      {a.company} {titleCase(k)}
                                    </button>
                                  ),
                              ),
                            )}
                          </>
                        )}
                      </div>
                    );
                  },
                )}
              </div>
            </div>
          ) : rows.length ? (
            <div className="scroll">
              <table>
                <thead>
                  <tr>
                    <th></th>
                    {fields.map((k) => (
                      <th key={k}>
                        <button
                          onClick={() => {
                            R(!reverse);
                            O(k);
                          }}
                        >
                          {titleCase(k)}{" "}
                          {sort === k ? (reverse ? "↓" : "↑") : ""}
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((a) => (
                    <tr key={a.id}>
                      <td>
                        <input
                          type="checkbox"
                          aria-label={"Select " + a.title}
                          checked={chosen.includes(a.id)}
                          onChange={(e) =>
                            C(
                              e.target.checked
                                ? [...chosen, a.id]
                                : chosen.filter((t) => t !== a.id),
                            )
                          }
                        />
                        <button onClick={() => E(a)}>Edit</button>
                      </td>
                      {fields.map((k) => (
                        <td key={k}>
                          {k === "stage" ? (
                            <select
                              aria-label="Application stage"
                              value={a.stage}
                              onChange={(e) =>
                                commit([{ ...a, stage: e.target.value }])
                              }
                            >
                              {stages.map((s) => (
                                <option key={s}>{s}</option>
                              ))}
                            </select>
                          ) : k === "url" ? (
                            <>
                              <Link url={a.url}>Open</Link>{" "}
                              <button onClick={() => verify(a)}>Verify</button>
                            </>
                          ) : (
                            <input
                              aria-label={k}
                              key={String(a[k])}
                              defaultValue={a[k]}
                              type={dates.includes(k) ? "date" : "text"}
                              onBlur={(e) => {
                                if (e.target.value !== String(a[k] ?? ""))
                                  commit([{ ...a, [k]: e.target.value }]);
                              }}
                            />
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Empty>Save jobs or add an application to begin tracking.</Empty>
          )}
        </>
      )}
    </div>
  );
}
