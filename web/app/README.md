# Liverpool Match Companion

A static, free-hosted guide to Liverpool men's 2026–27 competitive matches. It lists fixtures, scores, and confirmed U.S. viewing services. It does not stream matches. The approved interface combines a large next-match panel with a date-ordered season timeline.

## Data and upkeep

`matches.json` is a reviewed snapshot. Its 38 Premier League fixtures started from [OpenFootball's CC0 dataset](https://github.com/openfootball/football.json/blob/master/2026-27/en.1.json). Scores and amended dates were checked against a [current results list](https://www.11v11.com/teams/liverpool/option/fixtures/). Champions League details come from [UEFA](https://www.uefa.com/uefachampionsleague/news/02a8-2176fa83582b-d99f0b27f405-1000--2026-27-champions-league-fixtures-and-results-by-team/). Cup fixtures and U.S. viewing links have match-specific sources in each record. The `seed_matches.py` script reproduces the initial snapshot, but should not run unattended because the upstream file has lagged results and some schedule changes.

For a confirmed change, edit the match record in `matches.json`, add its source URL, update `checkedAt`, and run `node scripts/validate-matches.mjs`. Aim to publish within one hour after learning of a confirmed change. Mark changed dates or kickoff times in `changed`. Set `kickoffUtc`, `venue`, `score`, or `viewing` to `null` until verified. Do not infer a streaming service from a competition's general TV rights. Add newly drawn cup matches as they are confirmed. The next push to `main` publishes the site through GitHub Pages.

`score` is always Liverpool first, independent of home/away. `date` is the match's UK calendar date; `kickoffUtc` is an ISO timestamp displayed in the visitor's local time. Each record's `sources` are shown on the site. `viewing.sourceUrl` must support that match or a service's commitment to show every match in that competition.

## Local preview

From the repository root, run `python3 -m http.server 8000 --directory web/app` and open `http://localhost:8000`. No package install or API key is required.
