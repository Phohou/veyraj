import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Check,
  ChevronDown,
  MapPin,
  Search,
  Sparkles,
  Star,
  BriefcaseBusiness,
  CalendarClock,
  Menu,
  X,
  ArrowUp,
  Layers,
  Command,
  Hexagon,
  Sun,
} from "lucide-react";
import { Logo, icons, pages } from "./ui";
export function Landscape() {
  return (
    <svg
      className="land"
      viewBox="0 0 1440 650"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <filter id="grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".58"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
      </defs>
      {["#dbe9ff", "#c5dcff", "#a0c6ff", "#7faafa", "#497fee", "#285ccc"].map(
        (fill, i) => {
          let seed = i + 11;
          const rand = () => {
            seed = (seed * 16807) % 2147483647;
            return seed / 2147483647;
          };
          const points = Array.from({ length: 721 }, (_, n) => {
            const x = n * 2,
              y =
                240 +
                55 * i +
                Math.sin(n / 42 + i * 2) * 30 +
                Math.sin(n / 18 + i) * 13 +
                Math.sin(n / 6) * 3 +
                Math.min(n, 720 - n) * 0.84 +
                rand() * (i + 2);
            return x + "," + y.toFixed(1);
          }).join(" ");
          return (
            <polygon
              key={i}
              points={"0,650 " + points + " 1440,650"}
              fill={fill}
            />
          );
        },
      )}
      <rect
        width="1440"
        height="650"
        filter="url(#grain)"
        opacity=".12"
        style={{ mixBlendMode: "multiply" }}
      />
    </svg>
  );
}
export function Preview() {
  return (
    <div className="preview">
      <aside>
        <Logo />
        {pages.slice(0, 10).map((t, i) => {
          const Icon = icons[i];
          return (
            <span key={t}>
              <Icon />
              {t}
            </span>
          );
        })}
      </aside>
      <div className="previewBody">
        <div className="row">
          <h2>
            Good morning, Alex <span>👋</span>
          </h2>
          <div className="grow" />
          <span className="sample">Sample workspace</span>
          <span className="avatar">A</span>
        </div>
        <div className="fakeSearch">
          <Sparkles />
          Find remote AI engineering roles for new grads
          <div className="grow" />
          <b>
            <ArrowUp />
          </b>
        </div>
        <div className="metrics">
          {["New matches", "Strong matches", "Applications", "Interviews"].map(
            (s, i) => {
              const I = [Sparkles, Star, BriefcaseBusiness, CalendarClock][i];
              return (
                <div key={s}>
                  <span>
                    <I />
                    {s}
                  </span>
                  <strong>{[24, 12, 8, 3][i]}</strong>
                  <svg viewBox="0 0 78 32">
                    <path
                      d={
                        [
                          "M0 26 L9 20 18 23 30 11 42 18 50 14 59 15 77 2",
                          "M0 27 L12 24 22 13 32 19 46 10 56 14 77 3",
                          "M0 28 L12 15 25 21 38 13 50 18 66 6 77 9",
                          "M0 27 L16 25 28 15 43 21 59 11 68 14 77 4",
                        ][i]
                      }
                      stroke="currentColor"
                      strokeWidth="2.6"
                      fill="none"
                    />
                  </svg>
                </div>
              );
            },
          )}
        </div>
        <div className="row">
          <h3>Today’s top matches</h3>
          <div className="grow" />
          <a>
            View all jobs <ArrowRight />
          </a>
        </div>
        {["AI Engineer, New Grad", "Software Engineer", "Data Scientist"].map(
          (x, i) => {
            const I = [Layers, Command, Hexagon][i];
            return (
              <div className="previewJob row" key={x}>
                <b>
                  <I />
                </b>
                <div>
                  <strong>{x}</strong>
                  <small>
                    {["Arcfield Labs", "Forma", "Echo Cloud"][i]}　·　
                    <MapPin /> Remote　·　$95k – $125k
                  </small>
                </div>
                <div className="grow" />
                <em>{96 - 3 * i}% match</em>
                <Bookmark />
              </div>
            );
          },
        )}
      </div>
    </div>
  );
}
export function Privacy() {
  return (
    <article className="box stack">
      <h2>Privacy at Veyra</h2>
      <p>
        Resume extraction runs in this browser. Saving stores extracted text,
        versions, preferences, applications, notes and chats in your account.
        Original files stay on your device. Hosted accounts use Supabase Auth
        and PostgreSQL. Development accounts use a local database. This browser
        retains your session and theme.
      </p>
      <p>
        Cloudflare serves the hosted site and processes API requests. Shared
        feeds run independently of your profile. Verification requests fetch
        approved listing links. External links open third-party sites with their
        own policies. Screenshot recognition downloads OCR software from
        jsDelivr.
      </p>
      <p>
        AI drafting requires your consent. Selected evidence goes to Workers AI,
        a configured local model, or explicitly selected OpenAI. Live research
        sends your query. Avoid personal information. Review generated text
        before use. We never apply or message people on your behalf.
      </p>
      <p>
        Export records or delete your account in Settings. Deletion removes
        active private records. Infrastructure backups may persist under
        provider retention policies.
      </p>
    </article>
  );
}
export function Landing({ start }: { start: (s: string) => void }) {
  const [menu, toggle] = useState(false);
  return (
    <div className="landing">
      <header>
        <Logo />
        <nav className={menu ? "open" : ""} onClick={() => toggle(false)}>
          <a href="#features">Features</a>
          <a href="#how">How it works</a>
          <a href="#privacy">Privacy</a>
          <a href="#faq">FAQ</a>
        </nav>
        <div className="row">
          <button className="quiet" onClick={() => start("login")}>
            Sign in
          </button>
          <button className="primary" onClick={() => start("signup")}>
            Get started <ArrowUpRight />
          </button>
          <button
            className="mobile"
            aria-label="Menu"
            onClick={() => toggle(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main>
        <section className="hero">
          <Landscape />
          <div className="intro">
            <span className="eyebrow">
              <Sparkles /> AI-powered job discovery
            </span>
            <h1>
              Find work that <i>fits you.</i>
            </h1>
            <p>
              Turn your resume into personalized job matches, find the right
              recruiters, and track every application in one place.
            </p>
            <div className="actions">
              <button className="primary" onClick={() => start("signup")}>
                Get started free <ArrowRight />
              </button>
              <a className="btn" href="#how">
                See how it works <ChevronDown />
              </a>
            </div>
          </div>
          <Preview />
        </section>
        <section id="features">
          <h2>From first search to final interview</h2>
          <div className="tiles">
            {[
              "Know where you stand",
              "Reach the right people",
              "Keep the next step in sight",
            ].map((t, i) => {
              const Icon = [Search, Sun, CalendarClock][i];
              return (
                <article key={t} className="box">
                  <Icon />
                  <h3>{t}</h3>
                  <p>
                    {
                      [
                        "See how your skills and experience line up with each role, including gaps and eligibility questions.",
                        "Look for recruiting contacts with public evidence and draft a personal introduction.",
                        "Track assessments, interviews and follow-ups in a table, board or calendar.",
                      ][i]
                    }
                  </p>
                </article>
              );
            })}
          </div>
        </section>
        <section id="how">
          <h2>How it works</h2>
          {[
            "Upload your resume or paste its text. Check the extracted details.",
            "Tell Veyra what you want in your next role.",
            "Review ranked listings and apply directly. Save jobs to track your progress.",
          ].map((s, i) => (
            <h3 key={s}>
              <em>0{i + 1}</em> {s}
            </h3>
          ))}
          <button className="primary" onClick={() => start("signup")}>
            Create free account <Check />
          </button>
        </section>
        <section id="privacy">
          <Privacy />
        </section>
        <section id="faq">
          <h2>Frequently asked questions</h2>
          {[
            "Is Veyra free?",
            "What does a match score mean?",
            "Does Veyra apply for me?",
          ].map((s, i) => (
            <details key={s}>
              <summary>{s}</summary>
              {
                [
                  "Core discovery, matching and tracking are free. Optional AI services depend on operator configuration and quotas.",
                  "It measures alignment with available requirements. It cannot predict hiring decisions.",
                  "No. You decide when to apply and whom to contact.",
                ][i]
              }
            </details>
          ))}
        </section>
      </main>
    </div>
  );
}
