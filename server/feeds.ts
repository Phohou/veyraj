import { safe, skills, type Job, type Row } from "../src/core.ts";
export type RPC = (op: string, u: string | null, p?: any) => Promise<any>;
const plain = (s: any) =>
  String(s ?? "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/<[^>]{1,500}>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
const date = (s: any) =>
  s && !isNaN(Date.parse(s)) ? new Date(s).toISOString() : "";
export function normalize(r: Row, b: Row): Job | null {
  const source = b.type;
  const url = safe(r.absolute_url || r.hostedUrl || r.jobUrl || r.url);
  const company = plain(
    r.companyName || r.company_name || r.hiringOrganization?.name || b.name,
  );
  const title = plain(r.jobTitle || r.title || r.text);
  if (!url || !company || !title || r.isListed === false) return null;
  const description = plain(
    r.jobDescription ||
      r.descriptionPlain ||
      r.description ||
      r.content ||
      r.jobExcerpt,
  ).slice(0, 4200);
  const location = plain(
    r.location?.name ||
      r.location ||
      r.categories?.location ||
      r.jobGeo ||
      r.jobLocation?.address?.addressLocality,
  );
  const mode =
    r.remote ||
    r.isRemote ||
    source === "Jobicy" ||
    r.workplaceType === "remote" ||
    /remote/i.test(location)
      ? "Remote"
      : /hybrid/i.test(location + r.workplaceType)
        ? "Hybrid"
        : r.workplaceType === "on-site"
          ? "On-site"
          : "";
  const posted = date(
    r.first_published ||
      r.publishedAt ||
      r.pubDate ||
      r.datePosted ||
      (r.createdAt
        ? new Date(r.createdAt)
        : r.created_at
          ? new Date(r.created_at * 1000)
          : null),
  );
  const yrs = description.match(
    /(\d{1,2})(?:\+|\s*[-–]\s*\d+)? years?(?: of)? (?:\w+ ){0,3}experience/i,
  );
  const money = description.match(
    /\$([\d,]{5,8})\s*(?:to|[-–])\s*\$([\d,]{5,8})/,
  );
  const min =
      r.salaryMin || r.salaryRange?.min || money?.[1].replaceAll(",", ""),
    max = r.salaryMax || r.salaryRange?.max || money?.[2].replaceAll(",", "");
  const currency =
    r.salaryCurrency || r.salaryRange?.currency || (money ? "$" : "");
  const salary =
    min || max
      ? [
          currency,
          min,
          max ? "– " + max : "",
          r.salaryPeriod || r.salaryRange?.interval,
        ]
          .filter(Boolean)
          .join(" ")
      : "";
  const contact =
    description.match(
      /(?:[Rr]ecruiter|[Hh]iring contact):\s*([A-Z][a-z'-]+ [A-Z][a-z'-]+)\b/,
    )?.[1] || "";
  const direct = ["Greenhouse", "Lever", "Ashby"].includes(source);
  const expires = date(r.validThrough);
  return {
    id: url
      .split("#")[0]
      .replace(/\?utm_.*/, "")
      .slice(0, 600),
    source,
    url,
    title,
    company,
    location,
    mode,
    posted,
    description,
    expires,
    industry: plain(
      r.jobIndustry || r.categories?.department || r.department || b.industry,
    ),
    type: plain(
      r.jobType || r.job_types || r.employmentType || r.categories?.commitment,
    ),
    years: yrs ? +yrs[1] : undefined,
    skills: skills(title + " " + description),
    salary,
    min: +min || undefined,
    max: /USD|\$/.test(currency) && +max > 10000 ? +max : undefined,
    contact,
    checked: new Date().toISOString(),
    status:
      expires && Date.parse(expires) < Date.now()
        ? "Expired"
        : direct
          ? "Likely Open"
          : "Verification Required",
    evidence: direct
      ? "Listed in employer feed. Form not checked."
      : "Listed on " + source + " · Employer confirmation needed.",
  };
}
export function unique(rows: Job[]) {
  const seen = new Set<string>();
  return rows.filter((j) => {
    const key = [j.company, j.title, j.location].join("|").toLowerCase();
    if (seen.has(j.id) || seen.has(key)) return false;
    seen.add(j.id);
    seen.add(key);
    return true;
  });
}
export async function request(url: string, headers?: Record<string, string>) {
  const res = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(13000),
    redirect: "manual",
  });
  if (!res.ok || Number(res.headers.get("content-length")) > 16000000)
    return {
      status: res.status,
      text: "",
      location: res.headers.get("location"),
    };
  const reader = res.body!.getReader(),
    decoder = new TextDecoder();
  let text = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    text += decoder.decode(value, { stream: true });
    if (text.length > 16000000) {
      await reader.cancel();
      throw Error("oversize");
    }
  }
  return { status: res.status, text, location: null };
}
export function structured(html: string, url: string) {
  for (const m of html.matchAll(
    /<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi,
  )) {
    try {
      const obj = JSON.parse(m[1]);
      const job = [obj]
        .flat()
        .concat(obj["@graph"] || [])
        .find((x) => x["@type"] === "JobPosting");
      if (job) return { ...job, url };
    } catch {
      continue;
    }
  }
  return null;
}
export interface Keys {
  USAJOBS_KEY?: string;
  USAJOBS_EMAIL?: string;
  ADZUNA_APP_ID?: string;
  ADZUNA_KEY?: string;
  ADZUNA_LICENSED?: string;
}
export function federal(row: Row) {
  const v = row.MatchedObjectDescriptor,
    range = v.PositionRemuneration?.[0];
  return {
    title: v.PositionTitle,
    companyName: v.OrganizationName,
    url: v.PositionURI,
    location: v.PositionLocationDisplay,
    description: v.QualificationSummary,
    jobType: v.PositionOfferingType?.[0]?.Name,
    datePosted: v.PublicationStartDate,
    validThrough: v.ApplicationCloseDate,
    salaryMin: range?.MinimumRange,
    salaryMax: range?.MaximumRange,
    salaryPeriod: range?.RateIntervalCode,
    salaryCurrency: "USD",
  };
}
export async function feed(b: Row, e: Keys = {}) {
  const t = encodeURIComponent(b.token || "");
  const endpoints: Record<string, string> = {
    Jobicy: "https://jobicy.com/api/jobs?count=25",
    Arbeitnow: "https://www.arbeitnow.com/api/job-board-api",
    Greenhouse:
      "https://boards-api.greenhouse.io/v1/boards/" + t + "/jobs?content=true",
    Ashby:
      "https://api.ashbyhq.com/posting-api/job-board/" +
      t +
      "?includeCompensation=true",
    Lever: "https://api.lever.co/v0/postings/" + t + "?mode=json&limit=100",
  };
  let headers: Record<string, string> | undefined;
  if (b.type === "USAJOBS") {
    if (!e.USAJOBS_KEY || !e.USAJOBS_EMAIL) throw Error("Credentials required");
    headers = {
      "Authorization-Key": e.USAJOBS_KEY,
      "User-Agent": e.USAJOBS_EMAIL,
    };
    endpoints.USAJOBS =
      "https://data.usajobs.gov/api/search?JobCategoryCode=2210;1550;1560&ResultsPerPage=25&DatePosted=14";
  }
  if (b.type === "Adzuna") {
    if (e.ADZUNA_LICENSED !== "true" || !e.ADZUNA_APP_ID || !e.ADZUNA_KEY)
      throw Error("Licensed access required");
    endpoints.Adzuna =
      "https://api.adzuna.com/v1/api/jobs/us/search/1?" +
      new URLSearchParams({
        app_id: e.ADZUNA_APP_ID,
        app_key: e.ADZUNA_KEY,
        results_per_page: "25",
        category: "it-jobs",
        sort_by: "date",
      });
  }
  const res = await request(endpoints[b.type], headers);
  if (!res.text) throw Error(String(res.status));
  const data = JSON.parse(res.text),
    rows: Row[] =
      b.type === "USAJOBS"
        ? data.SearchResult.SearchResultItems.map(federal)
        : b.type === "Adzuna"
          ? data.results.map((r: Row) => ({
              url: r.redirect_url,
              title: r.title,
              companyName: r.company?.display_name,
              location: r.location?.display_name,
              description: r.description,
              jobType: r.contract_type,
              datePosted: r.created,
            }))
          : data.jobs || data.data || data;
  const jobs = unique(
    rows.map((r) => normalize(r, b)).filter((j): j is Job => !!j),
  )
    .sort((a, b) => b.posted.localeCompare(a.posted))
    .slice(0, 100);
  if (b.type === "Jobicy") await checkJobicy(jobs);
  return jobs;
}
export async function checkJobicy(jobs: Job[]) {
  const ids = jobs.map((j) => j.url.match(/jobs\/(\d+)/)?.[1]).filter(Boolean);
  if (ids.length)
    try {
      const checks = await request(
        "https://jobicy.com/api/jobs/status?ids=" + ids.join(","),
      );
      const data = JSON.parse(checks.text);
      for (const j of jobs) {
        const state = data.jobs.find((s: Row) =>
          j.url.includes("/jobs/" + s.id + "-"),
        )?.status;
        if (state === "active" || state === "closed") {
          j.status = state === "active" ? "Likely Open" : "Closed";
          j.evidence =
            "Jobicy status API reported " +
            state +
            ". Employer form unconfirmed.";
          j.checked = data.checkedAt;
        }
      }
    } catch {
      /* retain unverified feed data */
    }
}
export async function run(db: RPC, e: Keys = {}) {
  const b = await db("claim", null);
  if (b) {
    let data: Job[] = [];
    try {
      data = await feed(b.config, e);
    } catch {
      await db("finish", null, {
        id: b.id,
        error: "Fetch or parse failed",
        data: [],
      });
      return;
    }
    await db("finish", null, { id: b.id, data });
  }
  const previous: Job[] = await db("stale", null);
  if (previous.length) {
    const before = previous.map((j) => j.checked);
    await checkJobicy(previous);
    const changes = previous
      .filter((j, i) => j.checked !== before[i])
      .map(({ id, checked, status, evidence }) => ({
        id,
        checked,
        status,
        evidence,
      }));
    if (changes.length) await db("rechecked", null, changes);
  }
  await db("notify", null);
}
export function verdict(
  j: Job,
  res: Awaited<ReturnType<typeof request>>,
  listed = false,
) {
  const checked = new Date().toISOString(),
    result = (status: string, evidence: string) => ({
      checked,
      status,
      evidence,
    });
  const html = res.text,
    body = plain(html);
  if (j.expires && Date.parse(j.expires) < Date.now())
    return result("Expired", "Listing expiration passed");
  if (
    [404, 410].includes(res.status) ||
    /applications (?:are )?closed|no longer accepting applications|position has been filled/i.test(
      body,
    )
  )
    return result("Closed", "Listing unavailable or explicitly closed");
  if (
    res.location ||
    res.status !== 200 ||
    !html ||
    /captcha|access denied|verify you are human/i.test(body)
  )
    return result(
      "Verification Required",
      "Blocked, redirected or unavailable",
    );
  if (!body.toLowerCase().includes(j.title.toLowerCase()))
    return result("Verification Required", "Specific role not found");
  if (
    listed &&
    /<form[^>]*(?:apply|application)|<input[^>]*type=["']file/i.test(html)
  )
    return result(
      "Verified Open",
      "Employer board, title and application form found",
    );
  return listed || /apply (?:now|for this)/i.test(body)
    ? result("Likely Open", "Role present. Form unconfirmed.")
    : result("Verification Required", "No application evidence");
}
export async function official(link: string, boards: Row[]) {
  if (!trusted(link, boards)) return;
  const u = new URL(link);
  if (
    !["boards.greenhouse.io", "job-boards.greenhouse.io"].includes(u.hostname)
  )
    return;
  const [, token, , job] = u.pathname.split("/");
  if (!/^\d+$/.test(job)) return;
  const board = boards.find(
    (b) => b.type === "Greenhouse" && b.token === token,
  );
  if (!board) return;
  const response = await request(
    "https://boards-api.greenhouse.io/v1/boards/" +
      token +
      "/jobs/" +
      job +
      "?questions=true",
  );
  if (!response.text) return;
  const raw = JSON.parse(response.text);
  const listing = normalize(raw, board);
  if (
    !listing ||
    String(raw.id) !== job ||
    !Array.isArray(raw.questions) ||
    !raw.questions.some((q: Row) => q.fields?.length)
  )
    return;
  if (
    !trusted(listing.url, boards) ||
    new URL(listing.url).pathname !== u.pathname
  )
    return;
  return {
    ...listing,
    status: "Verified Open",
    evidence:
      "The official Greenhouse board returned this requisition and its application fields.",
  };
}
export function trusted(url: string, boards: Row[]) {
  if (!safe(url)) return false;
  const u = new URL(url);
  if (
    u.hostname === "www.usajobs.gov" &&
    /^\/(?:job|GetJob\/ViewDetails)\/\d+$/i.test(u.pathname)
  )
    return true;
  if (
    [
      "jobicy.com",
      "www.arbeitnow.com",
      "arbeitnow.com",
      "www.arbeitnow.ch",
      "www.arbeitnow.co.uk",
      "www.arbeitnow.fr",
      "www.arbeitnow.nl",
    ].includes(u.hostname)
  )
    return /^\/(?:jobs|view)\/(?:companies\/[\w-]+\/)?[\w-]+\/?$/.test(
      u.pathname,
    );
  return boards.some(
    (b) =>
      b.token &&
      (
        {
          Greenhouse: ["job-boards.greenhouse.io", "boards.greenhouse.io"],
          Lever: ["jobs.lever.co"],
          Ashby: ["jobs.ashbyhq.com"],
        } as Record<string, string[]>
      )[b.type]?.includes(u.hostname) &&
      u.pathname.startsWith("/" + b.token + "/") &&
      /^\/[\w-]+\/(?:jobs\/)?[\w-]+\/?$/.test(u.pathname),
  );
}
