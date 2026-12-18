import { Skeleton } from "./components/ui/skeleton";
import { createRoot } from "react-dom/client";
import { useState, useEffect, useMemo, useRef, lazy, Suspense } from "react";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from "@tanstack/react-query";
import { type SupabaseClient } from "@supabase/supabase-js";
import {
  Menu,
  X,
  Moon,
  Sun,
  LogOut,
  ArrowUp,
  Sparkles,
  ArrowRight,
  Trash2,
  CircleAlert,
  CircleCheck,
} from "lucide-react";
import "@fontsource-variable/inter/index.css";
import "./style.css";
import {
  ctx,
  api,
  useApp,
  session,
  Logo,
  icons,
  pages,
  set,
  del,
  Input,
  Empty,
  download,
  type Change,
} from "./ui";
import { Landing, Privacy } from "./public";
const Tracker = lazy(() =>
  import("./tracker").then((v) => ({ default: v.Tracker })),
);
const Analytics = lazy(() =>
  import("./tracker").then((v) => ({ default: v.Analytics })),
);
import { Card, Discover } from "./jobs";
import { Chat, Research } from "./studio";
import { Profile } from "./profile";
import {
  match,
  eligible,
  age,
  closed,
  stages,
  today,
  type Row,
  type Job,
  type Ranked,
  weights,
} from "./core";
import boards from "../boards.json";
const client = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
});
let auth: SupabaseClient | undefined;
function Root() {
  const [config, configure] = useState<Row>(),
    [mode, M] = useState(""),
    [user, U] = useState(""),
    [email, E] = useState(""),
    [password, P] = useState(""),
    [error, F] = useState(""),
    [confirmation, setConfirmation] = useState(""),
    [submitting, setSubmitting] = useState(false),
    [toast, N] = useState("");
  const submissionPending = useRef(false);
  useEffect(() => {
    let timer: number;
    function popup(e: PromiseRejectionEvent) {
      N(String(e.reason?.message || "Try again"));
      window.clearTimeout(timer);
      timer = window.setTimeout(() => N(""), 4000);
    }
    window.addEventListener("unhandledrejection", popup);
    api("config")
      .then(async (c) => {
        if (!c.local) {
          const { createClient } = await import("@supabase/supabase-js");
          auth = createClient(c.url, c.key);
        }
        configure(c);
        if (c.local) {
          const local = JSON.parse(localStorage.fitSession || "null");
          if (local) {
            session(local.token);
            U(local.email);
          }
        } else {
          let lastUser = "";
          auth!.auth.onAuthStateChange((event, s) => {
            if (lastUser !== (s?.user.id || "")) client.clear();
            lastUser = s?.user.id || "";
            session(s?.access_token || "");
            U(s?.user.id || "");
            if (event === "PASSWORD_RECOVERY") M("update");
          });
        }
      })
      .catch(() => F("Unable to load configuration"));
    return () => window.removeEventListener("unhandledrejection", popup);
  }, []);
  function notice(s: string) {
    N(s);
    setTimeout(() => N(""), 3500);
  }
  async function signout(deleted = false) {
    window.scrollTo(0, 0);
    if (auth) await auth.auth.signOut({ scope: deleted ? "local" : "global" });
    else {
      try {
        if (!deleted) await api("logout", {});
      } catch {
        /* expired */
      }
      localStorage.removeItem("fitSession");
    }
    client.clear();
    session("");
    U("");
    M("");
    P("");
  }
  async function submit() {
    if (submissionPending.current) return;
    submissionPending.current = true;
    setSubmitting(true);
    F("");
    setConfirmation("");
    try {
      if (config?.local) {
        const data = await api("local", { email, password, op: mode });
        localStorage.fitSession = JSON.stringify(data);
        session(data.token);
        U(data.email);
      } else {
        const result =
          mode === "signup"
            ? await auth!.auth.signUp({ email, password })
            : mode === "reset"
              ? await auth!.auth.resetPasswordForEmail(email, {
                  redirectTo: location.origin,
                })
              : mode === "update"
                ? await auth!.auth.updateUser({ password })
                : await auth!.auth.signInWithPassword({ email, password });
        if (result.error) throw result.error;
        if (mode === "update") M("");
        if (mode === "reset" || mode === "signup")
          setConfirmation("Check your email for a confirmation link.");
      }
      P("");
    } catch (e) {
      F((e as Error).message);
    } finally {
      submissionPending.current = false;
      setSubmitting(false);
    }
  }
  return (
    <>
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
      {!config ? (
        <Empty>{error || "Loading Veyra…"}</Empty>
      ) : user && mode !== "update" ? (
        <Workspace
          key={user}
          config={config}
          signout={signout}
          notice={notice}
        />
      ) : !mode ? (
        <Landing
          start={(s) => {
            M(s);
            F("");
            setConfirmation("");
          }}
        />
      ) : (
        <div className="auth">
          <form
            className="box stack"
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            <div className="row">
              <Logo />
              <div className="grow" />
              <button type="button" aria-label="Back" disabled={submitting} onClick={() => M("")}>
                <X />
              </button>
            </div>
            <h2>
              {
                (
                  {
                    signup: "Create your account",
                    login: "Welcome back",
                    update: "Choose a new password",
                    reset: "Reset password",
                  } as Row
                )[mode]
              }
            </h2>
            {config.local && (
              <small>
                Local development · This computer only. Use a test password.
                Email verification is off.
              </small>
            )}
            {mode !== "update" && (
              <Input label="Email" value={email} on={E} type="email" />
            )}
            {mode !== "reset" && (
              <Input
                label="Password"
                value={password}
                on={P}
                type="password"
                placeholder="8 or more characters"
              />
            )}
            {error && (
              <div className="auth-feedback auth-error" role="alert">
                <CircleAlert aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}
            {!error && confirmation && (
              <div className="auth-feedback auth-success" role="status">
                <CircleCheck aria-hidden="true" />
                <span>{confirmation}</span>
              </div>
            )}
            <button
              className="primary"
              disabled={submitting || (mode !== "reset" && password.length < 8)}
            >
              {submitting ? "Please wait…" : mode === "signup"
                ? "Create account"
                : mode === "login"
                  ? "Sign in"
                  : "Continue"}
            </button>
            {config.google && (
              <button
                type="button"
                disabled={submitting}
                onClick={() =>
                  auth!.auth.signInWithOAuth({ provider: "google" })
                }
              >
                Continue with Google
              </button>
            )}
            {mode === "login" && !config.local && (
              <button type="button" disabled={submitting} onClick={() => M("reset")}>
                Forgot password?
              </button>
            )}
            <button
              type="button"
              className="quiet"
              disabled={submitting}
              onClick={() => {
                M(mode === "login" ? "signup" : "login");
                F("");
                setConfirmation("");
              }}
            >
              {mode === "login" ? "Create free account" : "Sign in instead"}
            </button>
          </form>
        </div>
      )}
    </>
  );
}
function Workspace({
  config,
  signout,
  notice,
}: {
  config: Row;
  signout: () => void;
  notice: (s: string) => void;
}) {
  const me = useQuery({
    queryKey: ["me"],
    queryFn: () => api("me"),
    refetchInterval: 120000,
  });
  const feed = useQuery<Job[]>({
    queryKey: ["jobs"],
    queryFn: async () => {
      const rows: Job[] = [];
      for (let i = 0; i < 10; i++) {
        const chunk = await api("jobs?offset=" + i * 50);
        rows.push(...chunk);
        if (chunk.length < 50) break;
      }
      return rows;
    },
    staleTime: 60000,
    refetchInterval: 600000,
  });
  const [page, G] = useState(0),
    [query, Q] = useState(""),
    [selected, S] = useState<Ranked>(),
    [open, O] = useState(false),
    [dark, D] = useState(localStorage.fitTheme === "dark");
  const db = me.data,
    p = db?.profiles[0] || {};
  const jobs = useMemo(
    () =>
      (feed.data || [])
        .filter(
          (j, i, rows) => rows.findIndex((other) => other.id === j.id) === i,
        )
        .map((j) => match(j, p, p.weights || weights))
        .sort((a, b) => b.opportunity - a.opportunity),
    [feed.data, me.data],
  );
  function go(n: number, q = "") {
    Q(q);
    G(n);
    O(false);
    window.scrollTo(0, 0);
  }
  async function save(...rows: Change[]) {
    if (!rows.length) return;
    await api("save", rows);
    await me.refetch();
    notice("Saved");
  }
  function track(...list: Ranked[]) {
    const rows = list
      .filter((j) => !db.applications.some((a: Row) => a.jobId === j.id))
      .flatMap((j) => {
        const id = crypto.randomUUID();
        return [
          set(
            "applications",
            {
              jobId: j.id,
              company: j.company,
              title: j.title,
              location: j.location,
              mode: j.mode,
              salary: j.salary,
              years: j.years,
              score: j.score,
              competition: j.competition,
              contacts: j.contact,
              status: j.status,
              checked: j.checked,
              category: j.industry,
              stage: "Interested",
              saved: today(),
              url: j.url,
              version: db.resume_versions[0]?.name,
            },
            id,
          ),
          set("saved_jobs", { url: j.url }, j.id),
          set("application_events", {
            application: id,
            stage: "Interested",
            date: today(),
          }),
        ];
      });
    if (rows.length) save(...rows);
    else notice("Already saved");
  }
  async function verify(j: Row) {
    const r = await api("verify", { id: j.jobId || j.id, url: j.url });
    notice(r.status + " · " + r.evidence);
    if (j.stage)
      await save(
        set("applications", {
          ...j,
          status: r.status,
          checked: r.checked || new Date().toISOString(),
        }),
      );
    else await feed.refetch();
    return r;
  }
  if (me.isError)
    return (
      <Empty>
        Session unavailable. <button onClick={() => signout()}>Sign out</button>
      </Empty>
    );
  if (!db) return <Skeleton className="skeleton" />;
  const current = !p.name && page !== 11 ? 8 : page;
  const select = (j: Ranked) => {
    S(j);
    if (![1, 3, 4, 5].includes(current)) go(1);
    setTimeout(
      () =>
        document.getElementById("detail")?.scrollIntoView({ block: "start" }),
      80,
    );
  };
  return (
    <ctx.Provider
      value={{
        db,
        p,
        jobs,
        go,
        save,
        track,
        verify,
        query,
        select,
        selected,
        config,
        signout,
        notice,
      }}
    >
      <div className={"workspace " + (dark ? "dark" : "")}>
        <aside className={open ? "open" : ""}>
          <div className="row">
            <Logo />
            <button
              className="mobile"
              aria-label="Close menu"
              onClick={() => O(false)}
            >
              <X />
            </button>
          </div>
          {pages.map((s, i) => {
            const Icon = icons[i];
            return (
              (i !== 12 || db.admin) && (
                <button
                  key={s}
                  className={i === current ? "active" : ""}
                  onClick={() => go(i)}
                >
                  <Icon />
                  {s}
                  {i === 10 && db.notifications.some((n: Row) => !n.read) && (
                    <b>•</b>
                  )}
                </button>
              )
            );
          })}
          <div className="grow" />
          <button onClick={() => signout()}>
            <LogOut />
            Sign out
          </button>
        </aside>
        <main>
          <div className="top row">
            <button
              className="mobile"
              aria-label="Menu"
              onClick={() => O(true)}
            >
              <Menu />
            </button>
            <strong>{pages[current]}</strong>
            <div className="grow" />
            <small>
              {config.local ? "Local development" : "Free workspace"}
            </small>
            <button
              aria-label="Switch theme"
              className="quiet"
              onClick={() => {
                D(!dark);
                localStorage.fitTheme = dark ? "light" : "dark";
              }}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
            <span className="avatar">{p.name?.[0] || "F"}</span>
          </div>
          <div className="body stack">
            {feed.isError && (
              <button onClick={() => feed.refetch()}>
                Job feed unavailable · Retry
              </button>
            )}
            {feed.isPending && <Skeleton className="skeleton" />}
            {current === 0 ? (
              <Dashboard />
            ) : [1, 3, 4, 5].includes(current) ? (
              <Discover page={current} key={current + query} />
            ) : current === 2 ? (
              <Chat />
            ) : current === 7 ? (
              <Suspense fallback={<Skeleton className="skeleton" />}>
                <Tracker />
              </Suspense>
            ) : current === 8 ? (
              <Profile />
            ) : current === 10 ? (
              <Notifications />
            ) : current === 11 ? (
              <Settings />
            ) : current === 12 ? (
              <Admin />
            ) : (
              <Research key={current} prep={current === 9} />
            )}
          </div>
        </main>
      </div>
    </ctx.Provider>
  );
}
function Dashboard() {
  const { p, jobs, go, db, save } = useApp(),
    [q, Q] = useState("");
  const active = db.applications.filter(
      (a) => !a.archive && stages.indexOf(a.stage) < 10,
    ),
    matches = jobs.filter((j) => eligible(j, p) && !closed(j));
  const metrics = [
    matches.filter((j) => age(j) <= 3 && Number(j.score) >= 60),
    matches.filter((j) => Number(j.score) >= 80),
    active.filter((a) => a.applied),
    active.filter((a) => a.interview >= today()),
    active.filter((a) => a.assessment >= today()),
    active.filter((a) => a.followUp && a.followUp <= today()),
  ];
  return (
    <>
      <h1>Hello, {p.name.split(" ")[0]}</h1>
      <form
        className="search"
        onSubmit={(e) => {
          e.preventDefault();
          go(2, q);
        }}
      >
        <Sparkles />
        <input
          placeholder="Ask Veyra to find your next role…"
          value={q}
          onChange={(e) => Q(e.target.value)}
        />
        <button className="primary" aria-label="Ask Veyra">
          <ArrowUp />
        </button>
      </form>
      <div className="stats">
        {[
          "New matches · 3d",
          "Strong matches",
          "Active applications",
          "Interviews",
          "Assessments",
          "Follow-ups due",
        ].map((s, i) => (
          <button key={s} onClick={() => go(i === 0 ? 1 : i === 1 ? 3 : 7)}>
            <small>{s}</small>
            <h2>{metrics[i].length}</h2>
          </button>
        ))}
      </div>
      <div className="home">
        <div className="stack">
          <div className="row">
            <h3>Today’s recommendations</h3>
            <div className="grow" />
            <button className="quiet" onClick={() => go(1)}>
              View all <ArrowRight />
            </button>
          </div>
          {matches.slice(0, 6).map((j) => (
            <Card key={j.id} j={j} compact />
          ))}
          {!matches.length && (
            <Empty>
              No jobs yet. Check your preferences or wait for the next sync.
            </Empty>
          )}
        </div>
        <div className="stack">
          <Suspense fallback={<Skeleton className="skeleton" />}>
            <Analytics mini />
          </Suspense>
          <div className="box stack">
            <h3>Upcoming deadlines</h3>
            {active.flatMap((a) =>
              ["interview", "assessment", "followUp"]
                .filter((k) => a[k] >= today())
                .map((k) => (
                  <small key={a.id + k}>
                    {a[k]} · {k} · {a.company}
                  </small>
                )),
            )}
            <button onClick={() => go(7)}>Open tracker</button>
          </div>
          <div className="box stack">
            <h3>Saved searches</h3>
            {db.saved_searches.map((s) => (
              <div className="row" key={s.id}>
                <button onClick={() => go(1, s.term)}>{s.term}</button>
                <button
                  aria-label="Delete search"
                  onClick={() => save(del("saved_searches", s.id))}
                >
                  <Trash2 />
                </button>
              </div>
            ))}
            <button onClick={() => go(1)}>Discover jobs</button>
          </div>
          <div className="box stack">
            <h3>Recruiter discoveries</h3>
            {matches
              .filter((j) => j.contact)
              .slice(0, 4)
              .map((j) => (
                <small key={j.id}>
                  {j.contact} · {j.company} · Unverified
                </small>
              ))}
            <button onClick={() => go(6)}>Research contacts</button>
          </div>
        </div>
      </div>
    </>
  );
}
function Notifications() {
  const { db, save, select, jobs } = useApp();
  return db.notifications.length ? (
    <>
      {db.notifications.map((n) => (
        <div key={n.id} className="box row wrap">
          <small>{n.date}</small>
          <strong className="grow">{n.text}</strong>
          {jobs
            .filter((j) => j.id === n.job)
            .map((j) => (
              <button key={j.id} onClick={() => select(j)}>
                View role
              </button>
            ))}
          <button
            disabled={n.read}
            onClick={() => save(set("notifications", { ...n, read: true }))}
          >
            {n.read ? "Read" : "Mark read"}
          </button>
        </div>
      ))}
    </>
  ) : (
    <Empty>
      New search results, status changes and reminders will appear here.
    </Empty>
  );
}
function Settings() {
  const { db, signout, p, save } = useApp(),
    [w, W] = useState<Row>(p.weights || weights);
  return (
    <div className="narrow stack">
      <Privacy />
      {p.name && (
        <div className="box stack">
          <h3>Match weights</h3>
          <div className="fields">
            {Object.keys(weights).map((k) => (
              <Input
                key={k}
                label={k}
                value={w[k]}
                type="number"
                on={(v) => W({ ...w, [k]: Math.max(0, Math.min(100, +v)) })}
              />
            ))}
          </div>
          <button
            onClick={() => save(set("profiles", { ...p, weights: w }, "main"))}
          >
            Save weights
          </button>
        </div>
      )}
      <button
        onClick={() => download("veyra.json", JSON.stringify(db, null, 2))}
      >
        Export my data
      </button>
      <button
        className="warn"
        onClick={async () => {
          if (
            confirm("Permanently delete this account and all private records?")
          ) {
            await api("delete", {});
            signout(true);
          }
        }}
      >
        Delete account
      </button>
    </div>
  );
}
function Admin() {
  const res = useQuery({ queryKey: ["admin"], queryFn: () => api("admin") }),
    [type, T] = useState("Greenhouse"),
    [name, N] = useState(""),
    [token, K] = useState(""),
    [config, C] = useState<Row>({});
  if (!res.data) return <Empty>Loading administrator data…</Empty>;
  const a = res.data,
    c = { ...a.config, ...config };
  async function send(p: Row) {
    await api("admin", p);
    await res.refetch();
    client.invalidateQueries({ queryKey: ["jobs"] });
  }
  return (
    <div className="stack">
      <h2>
        {a.users} profiles · {a.jobs} listings · {a.usage} AI calls today
      </h2>
      <small>
        Free plan target $0 · Review actual usage in provider consoles
      </small>
      <div className="box fields">
        {["daily", "global", "interval"].map((k, i) => (
          <Input
            key={k}
            label={
              [
                "Calls per user/day",
                "Calls per provider/day",
                "Refresh hours (2–48)",
              ][i]
            }
            type="number"
            value={c[k]}
            on={(v) => C({ ...config, [k]: +v })}
          />
        ))}
        <label>
          <input
            type="checkbox"
            checked={c.ai}
            onChange={() => C({ ...config, ai: !c.ai })}
          />{" "}
          Enable AI
        </label>
        <button onClick={() => send({ op: "settings", data: c })}>
          Save limits
        </button>
      </div>
      <div className="box stack">
        <h3>Job sources</h3>
        {a.sources.map((s: Row) => (
          <div key={s.id} className="row wrap">
            <strong>{s.id}</strong>
            <small>
              {s.failures} failures · Due {new Date(s.due).toLocaleString()}
            </small>
            <button
              onClick={() =>
                send({ op: "board", enabled: !s.enabled, data: s.config })
              }
            >
              {s.enabled ? "Disable" : "Enable"}
            </button>
            <button
              disabled={!s.enabled}
              onClick={() => send({ op: "refresh", id: s.id })}
            >
              Refresh
            </button>
          </div>
        ))}
        {["USAJOBS", "Adzuna"]
          .filter((t) => !a.sources.some((s: Row) => s.id === t))
          .map((t) => (
            <button
              key={t}
              onClick={() =>
                confirm(
                  "Confirm configured API keys and redistribution rights for " +
                    t,
                ) && send({ op: "board", enabled: true, data: { type: t } })
              }
            >
              Enable configured {t}
            </button>
          ))}
        <Input
          label="Validated Greenhouse registry"
          choices={["", ...boards.map((b) => b.name)]}
          value={name}
          on={(v) => {
            N(v);
            T("Greenhouse");
            K(boards.find((b) => b.name === v)?.id || "");
          }}
        />
        <div className="fields">
          <Input
            label="Adapter"
            value={type}
            on={T}
            choices={["Greenhouse", "Lever", "Ashby"]}
          />
          <Input label="Employer" value={name} on={N} />
          <Input label="Board ID" value={token} on={K} />
        </div>
        <button
          disabled={!name || !token}
          onClick={() =>
            confirm(
              "Do you have permission to display this board’s listings?",
            ) &&
            send({
              op: "board",
              enabled: true,
              data: {
                name,
                type,
                token,
                industry: boards.find((b) => b.id === token)?.industry,
              },
            })
          }
        >
          Add authorized board
        </button>
      </div>
      <h3>Sync history</h3>
      {a.runs?.map((r: Row) => (
        <small key={r.id}>
          {r.source} · {r.result} · {r.created_at}
        </small>
      ))}
      <h3>Reported listings</h3>
      {a.reports?.map((r: string) => (
        <p key={r}>{r}</p>
      ))}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={client}>
    <Root />
  </QueryClientProvider>,
);
