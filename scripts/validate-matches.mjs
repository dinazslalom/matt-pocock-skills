import { readFileSync } from "node:fs";

const file = new URL("../web/app/matches.json", import.meta.url);
const data = JSON.parse(readFileSync(file, "utf8"));
const competitions = new Set(["Premier League", "Champions League", "FA Cup", "Carabao Cup"]);
const statuses = new Set(["scheduled", "final", "postponed"]);
const ids = new Set();
const errors = [];

function fail(id, message) { errors.push(`${id}: ${message}`); }
function https(value) {
  try { return new URL(value).protocol === "https:"; }
  catch { return false; }
}

if (data.season !== "2026–27") errors.push("Unexpected season");
if (Number.isNaN(Date.parse(data.checkedAt))) errors.push("Invalid checkedAt");
if (!Array.isArray(data.matches) || data.matches.length === 0) errors.push("No matches");

let previousDate = "";
for (const match of data.matches || []) {
  const id = match.id || "(missing id)";
  if (ids.has(id)) fail(id, "duplicate id");
  ids.add(id);
  if (!competitions.has(match.competition)) fail(id, "invalid competition");
  if (!statuses.has(match.status)) fail(id, "invalid status");
  if (!match.opponent || typeof match.opponent !== "string") fail(id, "missing opponent");
  if (typeof match.home !== "boolean") fail(id, "missing home/away flag");
  if (!/^202[67]-\d\d-\d\d$/.test(match.date) || Number.isNaN(Date.parse(match.date))) fail(id, "invalid date");
  if (match.date < previousDate) fail(id, "not in date order");
  previousDate = match.date;
  if (match.kickoffUtc && (Number.isNaN(Date.parse(match.kickoffUtc)) || !match.kickoffUtc.endsWith("Z"))) fail(id, "invalid UTC kickoff");
  if (match.status === "final" && !/^\d+–\d+$/.test(match.score || "")) fail(id, "final score missing");
  if (match.status !== "final" && match.score) fail(id, "non-final match has score");
  if (!Array.isArray(match.sources) || match.sources.length === 0) fail(id, "source missing");
  for (const source of match.sources || []) {
    if (!source.label || !https(source.url)) fail(id, "invalid source");
  }
  if (match.viewing && (!match.viewing.service || !https(match.viewing.url) || !https(match.viewing.sourceUrl))) fail(id, "unverified viewing link");
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Validated ${data.matches.length} sourced matches.`);
}
