import { writeFileSync } from "node:fs";
const groups = {
  Software:
    "stripe figma gitlab reddit discord cloudflare datadog mongodb elastic twilio airbnb dropbox asana duolingo hubspot zoominfo amplitude postman grafanaLabs hashicorp launchdarkly intercom notion airtable calendly vercel netlify squarespace automattic everlaw retool dbtlabs cockroachlabs canonical sourcegraph",
  Finance:
    "robinhood coinbase affirm chime brex sofi ripple marqeta plaid betterment gusto adyen klarna",
  AI: "anthropic scaleai groq togetherai cerebras coreweave mistral literalai deepmind huggingface wayve waymo outlier",
  Commerce:
    "doordashusa instacart etsy chewy pinterest lyft flexport shipbob faire peloton",
  Health:
    "oscar healthie ro roivant springhealth himshers modernhealth headway growtherapy zocdoc",
  Security: "samsara okta cloudflare sentinelone wizinc verkada axonius",
  Consulting:
    "thoughtworks pivotalconsulting ghsmart capco publicissapient northhighland guidehouse slalom",
  Engineering: "spacex rocketlab anduril relativityspace formenergy",
};
const rows = [];
for (const [industry, ids] of Object.entries(groups))
  for (const id of ids.toLowerCase().split(" ")) {
    if (rows.some((x) => x.id === id)) continue;
    try {
      const base = "https://boards-api.greenhouse.io/v1/boards/" + id;
      const get = async (path) => {
        const r = await fetch(base + path, {
          signal: AbortSignal.timeout(9000),
        });
        if (!r.ok) throw Error(r.status);
        return r.json();
      };
      const { jobs } = await get("/jobs");
      const j = jobs.find(
        (j) => j.absolute_url?.startsWith("https://") && j.location?.name,
      );
      if (!j) continue;
      const name = j.company_name || (await get("")).name;
      if (name)
        rows.push({
          name,
          id,
          industry,
          location: j.location.name,
          url: "https://job-boards.greenhouse.io/" + id,
          source: "Greenhouse",
          sample: j.absolute_url,
          checked: new Date().toISOString(),
        });
    } catch (e) {
      if (!rows.length) console.log(id, e.message, e.cause?.code);
    }
    await new Promise((r) => setTimeout(r, 450));
  }
console.log(rows.length);
if (rows.length) writeFileSync("boards.json", JSON.stringify(rows, null, 2));
