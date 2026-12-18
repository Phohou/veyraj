import { createContext, useContext, type ReactNode } from "react";
import {
  LayoutDashboard,
  Compass,
  Sparkles,
  ScanHeart,
  Gem,
  Globe,
  Users,
  BriefcaseBusiness,
  Files,
  MessagesSquare,
  Bell,
  Settings,
  ShieldCheck,
} from "lucide-react";
import { safe, type Row, type Ranked } from "./core";
export const pages = [
  "Dashboard",
  "Discover Jobs",
  "AI Job Search",
  "Best Matches",
  "Hidden Gems",
  "Remote Work",
  "Recruiters",
  "Applications",
  "Resume Studio",
  "Interview Prep",
  "Notifications",
  "Settings",
  "Admin",
];
export const icons = [
  LayoutDashboard,
  Compass,
  Sparkles,
  ScanHeart,
  Gem,
  Globe,
  Users,
  BriefcaseBusiness,
  Files,
  MessagesSquare,
  Bell,
  Settings,
  ShieldCheck,
];
export type Change = { table: string; id: string; data?: Row };
export const set = (
  table: string,
  data: Row,
  id = data.id || crypto.randomUUID(),
): Change => ({ table, id, data });
export const del = (table: string, id: string): Change => ({ table, id });
export interface State {
  db: Record<string, Row[]>;
  p: Row;
  jobs: Ranked[];
  selected?: Ranked;
  select: (j: Ranked) => void;
  go: (page: number, q?: string) => void;
  save: (...rows: Change[]) => Promise<void>;
  track: (...jobs: Ranked[]) => void;
  notice: (s: string) => void;
  verify: (j: Row) => Promise<Row>;
  config: Row;
  signout: (deleted?: boolean) => void;
  query: string;
}
export const ctx = createContext<State>(null!);
export const useApp = () => useContext(ctx);
export let access = "";
export function session(t: string) {
  access = t;
}
export async function api(path: string, body?: any) {
  const r = await fetch("/api/" + path, {
    method: body ? "POST" : "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + access,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const j = await r.json();
  if (!r.ok) throw Error(j.error || "Try again");
  return j;
}
export function Logo() {
  return (
    <span className="logo">
      <img width="31" src="/mark.svg" />
      Veyra
    </span>
  );
}
export function Link({
  url,
  children,
  className,
}: {
  url: string;
  children: ReactNode;
  className?: string;
}) {
  return safe(url) ? (
    <a
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      href={safe(url)}
    >
      {children}
    </a>
  ) : null;
}
export function Mark({ name }: { name: string }) {
  return (
    <span
      className="mark"
      style={{
        background: ["#15233d", "#7252cf", "#11796e", "#2056dd", "#d94b26"][
          name.length % 5
        ],
      }}
    >
      {name.trim()[0]?.toUpperCase()}
    </span>
  );
}
export function Empty({ children }: { children: ReactNode }) {
  return <div className="empty">{children}</div>;
}
export function Input({
  label,
  value,
  on,
  type = "text",
  choices,
  placeholder,
}: {
  label: string;
  value: any;
  on: (x: string) => void;
  type?: string;
  choices?: string[];
  placeholder?: string;
}) {
  const props = {
    value: value ?? "",
    placeholder,
    onChange: (e: { target: { value: string } }) => on(e.target.value),
  };
  return (
    <label>
      {label}
      {choices ? (
        <select {...props}>
          {choices.map((x) => (
            <option key={x} value={x}>
              {x || "Any"}
            </option>
          ))}
        </select>
      ) : type === "area" ? (
        <textarea {...props} />
      ) : (
        <input {...props} type={type} />
      )}
    </label>
  );
}
export function download(name: string, text: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([text], { type: "text/plain;charset=utf-8" }),
  );
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
export const titleCase = (s: string) =>
  s[0].toUpperCase() +
  s.slice(1).replace(/[A-Z]/g, (l) => " " + l.toLowerCase());
