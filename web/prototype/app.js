// Three layouts and the chosen combination, switchable via ?variant= on this prototype-only page.
const matches = [
  { id: 1, opponent: "Brighton", competition: "Premier League", home: true, kickoff: "2026-08-15T14:00:00Z", venue: "Anfield", status: "final", score: "2–1", service: "Peacock", checked: "2026-08-15T19:20:00Z" },
  { id: 2, opponent: "Newcastle", competition: "Premier League", home: false, kickoff: "2026-09-20T15:30:00Z", venue: "St James’ Park", status: "final", score: "1–1", service: "Peacock", checked: "2026-09-20T18:10:00Z" },
  { id: 3, opponent: "Atlético Madrid", competition: "Champions League", home: true, kickoff: "2026-10-21T19:00:00Z", venue: "Anfield", status: "final", score: "3–2", service: "Paramount+", checked: "2026-10-21T22:00:00Z" },
  { id: 4, opponent: "West Ham", competition: "Premier League", home: true, kickoff: "2026-12-19T17:30:00Z", venue: "Anfield", status: "upcoming", service: "Peacock", changed: "Kickoff changed", checked: "2026-12-14T16:30:00Z" },
  { id: 5, opponent: "Fulham", competition: "Premier League", home: true, kickoff: "2027-01-06T20:00:00Z", venue: "Anfield", status: "upcoming", service: null, checked: "2026-12-14T16:30:00Z" },
  { id: 6, opponent: "Wolves", competition: "FA Cup", home: true, kickoff: null, dateHint: "New date to be announced", venue: "Anfield", status: "postponed", service: null, checked: "2026-12-14T16:30:00Z" },
  { id: 7, opponent: "Atalanta", competition: "Champions League", home: false, kickoff: null, dateHint: "February 2027 · time not confirmed yet", venue: null, status: "upcoming", service: "Paramount+", checked: "2026-12-14T16:30:00Z" },
  { id: 8, opponent: "Chelsea", competition: "Premier League", home: false, kickoff: "2027-03-15T20:00:00Z", venue: "Stamford Bridge", status: "upcoming", service: null, checked: "2026-12-14T16:30:00Z" },
  { id: 9, opponent: "Tottenham", competition: "Premier League", home: true, kickoff: null, dateHint: "May 2027 · time not confirmed yet", venue: "Anfield", status: "upcoming", service: null, checked: "2026-12-14T16:30:00Z" },
];

const variants = [
  { key: "A", name: "Matchday" },
  { key: "B", name: "Fixture board" },
  { key: "C", name: "Season timeline" },
  { key: "D", name: "Matchday + timeline" },
];
const competitions = ["All", "Premier League", "Champions League", "FA Cup"];
const currentUrl = new URL(window.location.href);
const initialVariant = currentUrl.searchParams.get("variant")?.toUpperCase();
const state = {
  variant: variants.some((item) => item.key === initialVariant) ? initialVariant : "A",
  competition: "All",
  selectedId: 4,
};

const app = document.querySelector("#app");
const switcher = document.querySelector("#variant-switcher");
const sourceDialog = document.querySelector("#source-dialog");

function dateText(value, options) {
  return new Intl.DateTimeFormat(undefined, options).format(new Date(value));
}

function shortDate(match) {
  return match.kickoff
    ? dateText(match.kickoff, { weekday: "short", month: "short", day: "numeric", year: "numeric" })
    : match.dateHint;
}

function localTime(match) {
  return match.kickoff
    ? dateText(match.kickoff, { hour: "numeric", minute: "2-digit", timeZoneName: "short" })
    : "Time not confirmed yet";
}

function checkedText(match) {
  return dateText(match.checked, { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
}

function monthText(match) {
  return match.kickoff
    ? dateText(match.kickoff, { month: "long", year: "numeric" })
    : match.id === 6 ? "January 2027" : match.id === 7 ? "February 2027" : "May 2027";
}

function scoreText(match) {
  return match.status === "final" ? match.score : "—";
}

function statusText(match) {
  return match.status === "final" ? "Final" : match.status === "postponed" ? "Postponed" : "Upcoming";
}

function teams(match) {
  return match.home ? `Liverpool <span class="versus">vs</span> ${match.opponent}` : `${match.opponent} <span class="versus">vs</span> Liverpool`;
}

function matchPills(match) {
  return `<span class="pill pill-${match.status}">${statusText(match)}</span>${match.changed ? `<span class="pill pill-change">${match.changed}</span>` : ""}`;
}

function serviceText(match) {
  return match.service || "U.S. viewing service not confirmed yet";
}

function serviceLink(match, className = "service-link") {
  return match.service
    ? `<button type="button" class="${className}" data-source aria-label="Preview ${match.service} viewing link">Example: open ${match.service} <span aria-hidden="true">↗</span></button>`
    : `<span class="service-pending">${serviceText(match)}</span>`;
}

function sourceButton() {
  return `<button type="button" class="source-button" data-source>Source ↗</button>`;
}

function sampleBanner() {
  return `<div class="sample-banner"><strong>Design prototype</strong><span>Fixtures and viewing services below are examples, not real match listings.</span></div>`;
}

function basicHeader(light = false) {
  return `<header class="site-header ${light ? "site-header-light" : ""}">
    <a class="brand" href="#top" aria-label="Liverpool match companion home"><span class="brand-mark">L</span><span>Match<span class="brand-emphasis">Companion</span></span></a>
    <nav aria-label="Page"><a href="#next">Next match</a><a href="#season">Season</a></nav>
    <span class="header-season">2026 / 27</span>
  </header>`;
}

function filteredMatches() {
  return state.competition === "All" ? matches : matches.filter((match) => match.competition === state.competition);
}

function optionsMarkup() {
  return competitions.map((competition) => `<option value="${competition}" ${state.competition === competition ? "selected" : ""}>${competition}</option>`).join("");
}

function filterChips() {
  return competitions.map((competition) => `<button type="button" class="filter-chip ${state.competition === competition ? "active" : ""}" data-competition="${competition}" aria-pressed="${state.competition === competition}">${competition}</button>`).join("");
}

function compactCard(match) {
  return `<article class="compact-card ${match.status === "postponed" ? "compact-postponed" : ""}">
    <div class="compact-date"><strong>${match.kickoff ? dateText(match.kickoff, { day: "2-digit" }) : "—"}</strong><span>${match.kickoff ? dateText(match.kickoff, { month: "short" }) : "TBA"}</span></div>
    <div class="compact-main"><div class="compact-meta">${match.competition} · ${shortDate(match)}</div><h3>${teams(match)}</h3><div class="compact-sub">${match.status === "postponed" ? "Postponed · new kickoff not confirmed yet" : localTime(match)} · ${match.venue || "Venue not confirmed yet"}</div></div>
    <div class="compact-right">${matchPills(match)}<strong class="compact-score">${scoreText(match)}</strong><span class="compact-service">${match.service ? serviceLink(match, "text-link") : serviceText(match)}</span><span class="compact-checked">Last checked ${checkedText(match)} · ${sourceButton()}</span></div>
  </article>`;
}

function matchdayHero() {
  const next = matches[3];
  return `<section class="a-hero" id="next">
        <div class="a-hero-inner">
          <div class="a-hero-copy"><p class="eyebrow">Your next match · ${next.competition}</p><div class="hero-pills">${matchPills(next)}</div>
            <h1>Liverpool <span>vs</span><br>${next.opponent}</h1>
            <p class="a-hero-date">${shortDate(next)} <span>·</span> ${localTime(next)}</p>
            <p class="a-hero-venue">${next.venue} · Local time shown for your device</p>
            <div class="a-hero-actions">${serviceLink(next, "primary-link")}${sourceButton()}</div>
          </div>
          <aside class="a-hero-panel" aria-label="Next match details"><div class="panel-kicker">Match details</div>
            <div class="panel-item"><span>Kickoff</span><strong>${localTime(next)}</strong></div>
            <div class="panel-item"><span>Venue</span><strong>${next.venue}</strong></div>
            <div class="panel-item"><span>U.S. viewing</span><strong>${serviceText(next)}</strong></div>
            <div class="panel-footer">Last checked ${checkedText(next)} · ${sourceButton()}</div>
          </aside>
        </div>
      </section>`;
}

function variantA() {
  return `<div class="variant-a" id="top">${sampleBanner()}${basicHeader()}
    <main>${matchdayHero()}
      <section class="a-season section-width" id="season"><div class="section-heading"><div><p class="eyebrow">The full picture</p><h2>Season fixtures</h2><p>Scores, schedule changes, and viewing details in one place.</p></div><label class="select-label">Competition<select data-filter>${optionsMarkup()}</select></label></div>
      <div class="a-season-list">${filteredMatches().map(compactCard).join("")}</div></section>
    </main><footer class="site-footer">Illustrative design · Liverpool Match Companion</footer>
  </div>`;
}

function boardRow(match) {
  return `<button class="board-row ${state.selectedId === match.id ? "selected" : ""}" type="button" data-select="${match.id}" aria-pressed="${state.selectedId === match.id}">
    <span class="board-date">${match.kickoff ? dateText(match.kickoff, { month: "short", day: "numeric" }) : "TBA"}<small>${match.kickoff ? localTime(match) : "Time TBA"}</small></span>
    <span class="board-match"><strong>${match.home ? "Liverpool" : match.opponent} <span>vs</span> ${match.home ? match.opponent : "Liverpool"}</strong><small>${match.competition}</small></span>
    <span class="board-status">${match.changed ? `<em>${match.changed}</em>` : statusText(match)}<small>${serviceText(match)}</small></span>
    <span class="board-score">${scoreText(match)}</span>
  </button>`;
}

function boardDetail(match) {
  return `<aside class="board-detail" id="next" aria-label="Selected match details"><p class="eyebrow">Selected match</p>${matchPills(match)}
    <div class="board-crest">LFC <span>●</span> ${match.opponent.slice(0, 3).toUpperCase()}</div>
    <h2>${teams(match)}</h2><p class="detail-comp">${match.competition}</p>
    <div class="detail-stat"><span>Kickoff</span><strong>${match.status === "postponed" ? "Postponed · new time not confirmed yet" : `${shortDate(match)} · ${localTime(match)}`}</strong></div>
    <div class="detail-stat"><span>Venue</span><strong>${match.venue || "Not confirmed yet"}</strong></div>
    <div class="detail-stat"><span>Final score</span><strong>${match.status === "final" ? match.score : "Not confirmed yet"}</strong></div>
    <div class="detail-stat"><span>U.S. viewing</span><strong>${serviceText(match)}</strong></div>
    <div class="detail-actions">${serviceLink(match, "primary-link")}${sourceButton()}</div>
    <p class="detail-checked">Last checked ${checkedText(match)}</p>
  </aside>`;
}

function variantB() {
  const selected = matches.find((match) => match.id === state.selectedId) || matches[3];
  return `<div class="variant-b" id="top">${sampleBanner()}<div class="board-shell">
    <aside class="board-sidebar"><div class="sidebar-brand"><span class="brand-mark">L</span><strong>Match<br>Companion</strong></div><div class="sidebar-label">2026 / 27</div><a href="#season">All fixtures <span>09</span></a><a href="#next">Selected match <span>↗</span></a><div class="sidebar-note">Local kickoff times<br>Verified viewing details<br>One season, every match</div></aside>
    <div class="board-main"><header class="board-top"><span>Fixtures / Liverpool FC</span><span>2026–27 season</span></header>
      <section class="board-content" id="season"><div class="board-title"><div><p class="eyebrow">Match centre</p><h1>The fixture board</h1><p>Choose a match for scores, changes, and U.S. viewing information.</p></div><div class="board-counter">09 <span>sample matches</span></div></div>
        <div class="board-filters" role="group" aria-label="Filter by competition">${filterChips()}</div>
        <div class="board-grid"><div class="board-list"><div class="board-list-head"><span>Date</span><span>Fixture</span><span>Status / Viewing</span><span>Score</span></div>${filteredMatches().map(boardRow).join("")}</div>${boardDetail(selected)}</div>
      </section>
    </div></div></div>`;
}

function timelineCard(match) {
  return `<article class="timeline-card ${match.status === "postponed" ? "timeline-postponed" : ""}"><div class="timeline-date"><span>${match.kickoff ? dateText(match.kickoff, { month: "short" }) : "TBA"}</span><strong>${match.kickoff ? dateText(match.kickoff, { day: "2-digit" }) : "—"}</strong></div>
    <div class="timeline-body"><div class="timeline-top"><span>${match.competition}</span>${matchPills(match)}</div><h3>${teams(match)}</h3>
      <p class="timeline-meta">${match.status === "postponed" ? "Postponed · new kickoff not confirmed yet" : `${shortDate(match)} · ${localTime(match)}`}<br>${match.venue || "Venue not confirmed yet"}</p>
      <div class="timeline-bottom"><span>${match.status === "final" ? `Final score <strong>${match.score}</strong>` : match.status === "postponed" ? "New kickoff pending" : "Upcoming match"}</span><span>${match.service ? serviceLink(match, "text-link") : serviceText(match)}</span></div>
      <p class="timeline-check">Last checked ${checkedText(match)} · ${sourceButton()}</p>
    </div></article>`;
}

function variantC() {
  const groups = Object.groupBy ? Object.groupBy(filteredMatches(), monthText) : filteredMatches().reduce((all, match) => { (all[monthText(match)] ||= []).push(match); return all; }, {});
  const next = matches[3];
  return `<div class="variant-c" id="top">${sampleBanner()}${basicHeader(true)}
    <main class="c-layout"><div class="c-intro"><p class="eyebrow">Liverpool · 2026 / 27</p><h1>A season,<br><em>match by match.</em></h1><p>Find the next kickoff, follow every result, and see where each match is confirmed to stream in the U.S.</p></div>
    <div class="c-columns"><div class="c-timeline" id="season"><div class="timeline-toolbar"><h2>Season timeline</h2><label class="select-label">Show<select data-filter>${optionsMarkup()}</select></label></div>
      ${Object.entries(groups).map(([month, items]) => `<section class="month-group"><h3 class="month-heading">${month}</h3><div class="month-cards">${items.map(timelineCard).join("")}</div></section>`).join("")}
    </div><aside class="c-aside" id="next"><div class="c-next"><p class="eyebrow">Coming up next</p><span class="c-next-icon">L</span><h2>Liverpool<br><em>vs ${next.opponent}</em></h2><p>${shortDate(next)}<br>${localTime(next)} · ${next.venue}</p><div class="c-next-link">${serviceLink(next, "primary-link")}</div><small>${next.changed} · Last checked ${checkedText(next)}</small></div><div class="c-aside-note"><strong>Only confirmed information</strong><p>If a kickoff, venue, or service is unknown, we say so clearly. No guesses.</p></div></aside></div>
    </main><footer class="site-footer">Illustrative design · Liverpool Match Companion</footer></div>`;
}

function variantD() {
  const groups = Object.groupBy ? Object.groupBy(filteredMatches(), monthText) : filteredMatches().reduce((all, match) => { (all[monthText(match)] ||= []).push(match); return all; }, {});
  return `<div class="variant-d" id="top">${sampleBanner()}${basicHeader()}
    <main>${matchdayHero()}
      <section class="d-season section-width" id="season"><div class="section-heading"><div><p class="eyebrow">The full picture</p><h2>Season timeline</h2><p>Every match in date order, with scores, changes, and U.S. viewing details.</p></div><label class="select-label">Competition<select data-filter>${optionsMarkup()}</select></label></div>
        <div class="d-timeline">${Object.entries(groups).map(([month, items]) => `<section class="month-group"><h3 class="month-heading">${month}</h3><div class="month-cards">${items.map(timelineCard).join("")}</div></section>`).join("")}</div>
      </section>
    </main><footer class="site-footer">Illustrative design · Liverpool Match Companion</footer></div>`;
}

function renderSwitcher() {
  const prototypeLocal = ["localhost", "127.0.0.1"].includes(window.location.hostname);
  if (!prototypeLocal) { switcher.innerHTML = ""; return; }
  const current = variants.find((item) => item.key === state.variant);
  switcher.innerHTML = `<div class="variant-switcher" role="group" aria-label="Prototype layouts"><button type="button" data-cycle="-1" aria-label="Previous layout">←</button><span><small>UI prototype</small><strong>${current.key} · ${current.name}</strong></span><button type="button" data-cycle="1" aria-label="Next layout">→</button></div>`;
}

function render() {
  app.innerHTML = state.variant === "B" ? variantB() : state.variant === "C" ? variantC() : state.variant === "D" ? variantD() : variantA();
  renderSwitcher();
}

function cycleVariant(direction) {
  const index = variants.findIndex((item) => item.key === state.variant);
  state.variant = variants[(index + direction + variants.length) % variants.length].key;
  const url = new URL(window.location.href);
  url.searchParams.set("variant", state.variant);
  window.history.replaceState({}, "", url);
  render();
  window.scrollTo({ top: 0, behavior: "instant" });
}

document.addEventListener("click", (event) => {
  const cycle = event.target.closest("[data-cycle]");
  if (cycle) { cycleVariant(Number(cycle.dataset.cycle)); return; }
  const chip = event.target.closest("[data-competition]");
  if (chip) {
    state.competition = chip.dataset.competition;
    if (!filteredMatches().some((match) => match.id === state.selectedId)) state.selectedId = filteredMatches()[0].id;
    render();
    return;
  }
  const row = event.target.closest("[data-select]");
  if (row) { state.selectedId = Number(row.dataset.select); render(); return; }
  if (event.target.closest("[data-source]")) sourceDialog.showModal();
});

document.addEventListener("change", (event) => {
  if (event.target.matches("[data-filter]")) { state.competition = event.target.value; render(); }
});

document.addEventListener("keydown", (event) => {
  if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
  if (event.target.closest("input, textarea, select, [contenteditable]")) return;
  if (sourceDialog.open) return;
  event.preventDefault();
  cycleVariant(event.key === "ArrowRight" ? 1 : -1);
});

document.querySelector("#close-dialog").addEventListener("click", () => sourceDialog.close());
render();
