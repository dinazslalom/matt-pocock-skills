const app = document.querySelector("#app");
const labels = ["All competitions", "Premier League", "Champions League", "FA Cup", "Carabao Cup"];
let documentData;
let selectedCompetition = labels[0];

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[character]));

function safeUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" ? parsed.href : "#";
  } catch {
    return "#";
  }
}

function dateFor(match) {
  return new Date(`${match.date}T12:00:00Z`);
}

function localKickoff(match) {
  if (!match.kickoffUtc) return "Kickoff time not confirmed yet";
  return new Intl.DateTimeFormat(undefined, {
    weekday: "short", month: "short", day: "numeric", year: "numeric",
    hour: "numeric", minute: "2-digit", timeZoneName: "short"
  }).format(new Date(match.kickoffUtc));
}

function dateLabel(match) {
  return new Intl.DateTimeFormat(undefined, {
    weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC"
  }).format(dateFor(match));
}

function checkedLabel(value) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short"
  }).format(new Date(value));
}

function teams(match) {
  const opponent = escapeHtml(match.opponent);
  return match.home ? `Liverpool <span class="vs">vs</span> ${opponent}` : `${opponent} <span class="vs">vs</span> Liverpool`;
}

function sourceLinks(match) {
  const sources = [...match.sources];
  if (match.viewing && !sources.some((source) => source.url === match.viewing.sourceUrl)) {
    sources.push({ label: "U.S. viewing confirmation", url: match.viewing.sourceUrl });
  }
  return sources.map((source) => `<a href="${safeUrl(source.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.label)} <span aria-hidden="true">↗</span></a>`).join("");
}

function viewingMarkup(match, hero = false) {
  if (!match.viewing) return `<span class="pending">U.S. viewing service ${match.status === "final" ? "not verified" : "not confirmed yet"}</span>`;
  const service = escapeHtml(match.viewing.service);
  return `<a class="${hero ? "service-button" : "service-link"}" href="${safeUrl(match.viewing.url)}" target="_blank" rel="noopener noreferrer">${hero ? "See " : ""}${service} <span aria-hidden="true">↗</span></a>`;
}

function statusMarkup(match) {
  const status = match.status === "final" ? "Final" : match.status === "postponed" ? "Postponed" : "Upcoming";
  return `<span class="pill ${match.status}">${status}</span>${match.changed ? `<span class="pill changed">${escapeHtml(match.changed)}</span>` : ""}`;
}

function nextMatch(matches) {
  const today = new Date().toISOString().slice(0, 10);
  return matches.find((match) => match.status !== "final" && match.status !== "postponed" && match.date >= today);
}

function hero(match) {
  if (!match) return `<section class="hero" id="next"><div class="hero-inner"><p class="eyebrow">Season complete</p><h1>Every match,<br><em>in one place.</em></h1></div></section>`;
  return `<section class="hero" id="next">
    <div class="hero-inner">
      <div class="hero-main">
        <p class="eyebrow">Your next match · ${escapeHtml(match.competition)}</p>
        <div class="hero-pills">${statusMarkup(match)}</div>
        <h1>${teams(match)}</h1>
        <p class="hero-date">${escapeHtml(localKickoff(match))}</p>
        <p class="hero-venue">${escapeHtml(match.venue || "Venue not confirmed yet")} · Times shown in your device's time zone</p>
        <div class="hero-actions">${viewingMarkup(match, true)}<a class="hero-source" href="${safeUrl(match.sources[0].url)}" target="_blank" rel="noopener noreferrer">Match source ↗</a><a class="hero-source" href="#match-${escapeHtml(match.id)}">Find in timeline ↓</a></div>
      </div>
      <aside class="hero-panel" aria-label="Next match details">
        <p class="panel-heading">Match details</p>
        <div class="panel-row"><span>Kickoff</span><strong>${escapeHtml(localKickoff(match))}</strong></div>
        <div class="panel-row"><span>Venue</span><strong>${escapeHtml(match.venue || "Not confirmed yet")}</strong></div>
        <div class="panel-row"><span>U.S. viewing</span><strong>${match.viewing ? escapeHtml(match.viewing.service) : "Not confirmed yet"}</strong></div>
        <p class="panel-footer">Last checked ${escapeHtml(checkedLabel(documentData.checkedAt))}</p>
      </aside>
    </div>
  </section>`;
}

function card(match) {
  const date = dateFor(match);
  const month = new Intl.DateTimeFormat(undefined, { month: "short", timeZone: "UTC" }).format(date);
  const day = new Intl.DateTimeFormat(undefined, { day: "2-digit", timeZone: "UTC" }).format(date);
  return `<article class="match-card${match.status === "postponed" ? " postponed" : ""}" id="match-${escapeHtml(match.id)}">
    <div class="date-stamp"><span>${escapeHtml(month)}</span><strong>${escapeHtml(day)}</strong></div>
    <div class="card-content">
      <div class="card-top"><span>${escapeHtml(match.competition)}</span><div>${statusMarkup(match)}</div></div>
      <h4>${teams(match)}</h4>
      <p class="card-meta">${escapeHtml(match.kickoffUtc ? localKickoff(match) : dateLabel(match) + (match.status === "final" ? " · Kickoff time not verified" : " · Kickoff time not confirmed yet"))}<br>${escapeHtml(match.venue || "Venue not confirmed yet")}</p>
      ${match.note ? `<p class="card-note">${escapeHtml(match.note)}</p>` : ""}
      <div class="card-bottom"><span>${match.status === "final" ? `Final score <strong>${escapeHtml(match.score)}</strong> <small>(Liverpool first)</small>` : "Final score pending"}</span><span>${viewingMarkup(match)}</span></div>
      <details class="sources"><summary>Sources · Last checked ${escapeHtml(checkedLabel(documentData.checkedAt))}</summary><div>${sourceLinks(match)}</div></details>
    </div>
  </article>`;
}

function timeline(matches) {
  const groups = new Map();
  for (const match of matches) {
    const key = match.date.slice(0, 7);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(match);
  }
  return [...groups].map(([key, group]) => {
    const heading = new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${key}-01T12:00:00Z`));
    return `<section class="month-group"><h3>${escapeHtml(heading)}</h3><div class="month-cards">${group.map(card).join("")}</div></section>`;
  }).join("");
}

function render() {
  const all = documentData.matches;
  const filtered = selectedCompetition === labels[0] ? all : all.filter((match) => match.competition === selectedCompetition);
  app.innerHTML = `${hero(nextMatch(all))}
    <section class="season" id="season">
      <div class="section-heading"><div><p class="eyebrow">The full picture</p><h2>Season timeline</h2><p>Real fixtures in date order, with scores, changes, and confirmed U.S. viewing.</p></div>
        <label class="filter-label">Competition<select id="competition-filter">${labels.map((label) => `<option value="${escapeHtml(label)}"${selectedCompetition === label ? " selected" : ""}>${escapeHtml(label)}</option>`).join("")}</select></label></div>
      <p class="data-note">${filtered.length} matches · Last checked ${escapeHtml(checkedLabel(documentData.checkedAt))} · Future dates can change. Unconfirmed details are labeled.</p>
      <div class="timeline">${timeline(filtered)}</div>
    </section>
    <footer><p>Independent Liverpool match guide · This site lists viewing services; it does not stream matches.</p><p>Fixture data: <a href="https://github.com/openfootball/football.json" target="_blank" rel="noopener noreferrer">OpenFootball (CC0)</a>, with manually checked updates. U.S. services are listed only when supported by a source.</p></footer>`;
  document.querySelector("#competition-filter").addEventListener("change", (event) => {
    selectedCompetition = event.target.value;
    render();
  });
}

try {
  const response = await fetch("./matches.json", { cache: "no-store" });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  documentData = await response.json();
  if (!Array.isArray(documentData.matches) || !documentData.matches.length) throw new Error("Match data missing");
  render();
} catch (error) {
  app.innerHTML = `<section class="error"><h1>Match data could not load</h1><p>Please try refreshing this page.</p><p class="error-detail">${escapeHtml(error.message)}</p></section>`;
}
