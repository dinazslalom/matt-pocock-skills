"""Create the initial, manually reviewed 2026–27 fixture snapshot.

Usage: python3 scripts/seed_matches.py path/to/openfootball/en.1.json
This is an initial import, not an unattended update job. Review changes before
re-running: the upstream file has lagged real results and fixture amendments.
"""

import json
import sys
from datetime import datetime, timezone
from pathlib import Path


PL_SOURCE = "https://github.com/openfootball/football.json/blob/master/2026-27/en.1.json"
RESULT_SOURCE = "https://www.11v11.com/teams/liverpool/option/fixtures/"
UEFA_SOURCE = "https://www.uefa.com/uefachampionsleague/news/02a8-2176fa83582b-d99f0b27f405-1000--2026-27-champions-league-fixtures-and-results-by-team/"
UCL_VIEWING_SOURCE = "https://www.paramountplus.com/shows/uefa-champions-league/"
PARAMOUNT = "https://www.paramountplus.com/"

# Dates and scores checked against the current results list. Scores are Liverpool first.
PL_RESULTS = {
    "Newcastle United FC": ("2026-08-23", "2–2"),
    "Nottingham Forest FC": ("2026-08-29", "2–2"),
    "Ipswich Town FC": ("2026-09-04", "2–0"),
    "Fulham FC": ("2026-09-12", "0–0"),
    "AFC Bournemouth": ("2026-09-20", "1–0"),
    "Manchester City FC": ("2026-10-11", "0–3"),
    "Brentford FC": ("2026-10-17", "2–1"),
    "Brighton & Hove Albion FC": ("2026-10-25", "2–0"),
    "Arsenal FC": ("2026-11-01", "0–1"),
    "Crystal Palace FC": ("2026-11-08", "3–1"),
    "Manchester United FC": ("2026-11-22", "4–0"),
    "Everton FC": ("2026-11-29", "1–1"),
    "Sunderland AFC": ("2026-12-02", "2–1"),
    "Chelsea FC": ("2026-12-05", "0–3"),
    "Leeds United FC": ("2026-12-12", "0–0"),
}

NAMES = {
    "Newcastle United FC": "Newcastle United",
    "Nottingham Forest FC": "Nottingham Forest",
    "Ipswich Town FC": "Ipswich Town",
    "Fulham FC": "Fulham",
    "AFC Bournemouth": "Bournemouth",
    "Manchester City FC": "Manchester City",
    "Brentford FC": "Brentford",
    "Brighton & Hove Albion FC": "Brighton",
    "Arsenal FC": "Arsenal",
    "Crystal Palace FC": "Crystal Palace",
    "Manchester United FC": "Manchester United",
    "Everton FC": "Everton",
    "Sunderland AFC": "Sunderland",
    "Chelsea FC": "Chelsea",
    "Leeds United FC": "Leeds United",
    "Tottenham Hotspur FC": "Tottenham Hotspur",
    "Hull City AFC": "Hull City",
    "Aston Villa FC": "Aston Villa",
    "Coventry City FC": "Coventry City",
}


def match(id, competition, opponent, home, date, *, kickoff=None, venue=None,
          status="scheduled", score=None, viewing=None, changed=None,
          note=None, sources=None):
    return dict(id=id, competition=competition, opponent=opponent, home=home,
                date=date, kickoffUtc=kickoff, venue=venue, status=status,
                score=score, viewing=viewing, changed=changed, note=note,
                sources=sources or [])


def main():
    upstream = json.loads(Path(sys.argv[1]).read_text())
    league = []
    for item in upstream["matches"]:
        if "Liverpool FC" not in (item["team1"], item["team2"]):
            continue
        home = item["team1"] == "Liverpool FC"
        raw_opponent = item["team2"] if home else item["team1"]
        opponent = NAMES[raw_opponent]
        date = item["date"]
        score = None
        status = "scheduled"
        sources = [{"label": "OpenFootball fixture data (CC0)", "url": PL_SOURCE}]
        if raw_opponent in PL_RESULTS and date < "2026-12-14":
            date, score = PL_RESULTS[raw_opponent]
            status = "final"
            sources.append({"label": "Result and date", "url": RESULT_SOURCE})
        else:
            sources.append({"label": "Current club fixture list", "url": "https://www.liverpoolfc.com/matches/mens-team/fixtures"})
        changed = None
        kickoff = None
        venue = "Anfield" if home else None
        if date == "2026-12-19":
            kickoff = "2026-12-19T17:30:00Z"
            changed = "Kickoff updated from initial fixture list"
            sources.append({"label": "Updated kickoff", "url": "https://www.liverpoolfc.com/"})
        elif date == "2026-12-26":
            kickoff = "2026-12-26T17:30:00Z"
            venue = "MKM Stadium"
            sources.append({"label": "Updated kickoff and venue", "url": "https://www.liverpoolfc.com/"})
        league.append(match("pl-" + item["round"].split()[-1], "Premier League",
                            opponent, home, date, kickoff=kickoff, venue=venue,
                            status=status, score=score, changed=changed,
                            sources=sources))

    ucl_viewing = {"service": "Paramount+", "url": PARAMOUNT,
                   "sourceUrl": UCL_VIEWING_SOURCE}
    ucl = [
        ("2026-09-09", "Atlético de Madrid", True, "2–1"),
        ("2026-10-14", "LASK", False, "6–3"),
        ("2026-10-20", "Villarreal", True, "4–3"),
        ("2026-11-04", "Fenerbahçe", False, "2–3"),
        ("2026-11-25", "Club Brugge", False, "3–0"),
        ("2026-12-09", "Porto", True, "1–2"),
        ("2027-01-19", "Inter", False, None),
        ("2027-01-27", "Lens", True, None),
    ]
    european = [match(f"ucl-{i}", "Champions League", opponent, home, date,
                      kickoff=f"{date}T20:00:00Z" if score is None else None,
                      venue="Anfield" if home else None,
                      status="final" if score else "scheduled", score=score,
                      viewing=ucl_viewing,
                      sources=[{"label": "UEFA fixtures and results", "url": UEFA_SOURCE},
                               {"label": "U.S. viewing", "url": UCL_VIEWING_SOURCE}])
                for i, (date, opponent, home, score) in enumerate(ucl, 1)]

    cup = [
        match("efl-3", "Carabao Cup", "Tottenham Hotspur", True,
              "2026-09-15", venue="Anfield", status="final", score="3–1",
              sources=[{"label": "Result and date", "url": RESULT_SOURCE}]),
        match("efl-4", "Carabao Cup", "Chelsea", True,
              "2026-10-28", venue="Anfield", status="final", score="1–1",
              note="Liverpool won on penalties.",
              sources=[{"label": "Result and date", "url": RESULT_SOURCE}]),
        match("efl-qf", "Carabao Cup", "Bournemouth", True,
              "2026-12-16", kickoff="2026-12-16T20:00:00Z",
              venue="Anfield",
              viewing={"service": "Paramount+", "url": PARAMOUNT,
                       "sourceUrl": "https://www.paramountplus.com/sneak-peak/liverpool-vs-bournemouth-carabao-cup-quarterfinal-2026-how-to-watch/"},
              sources=[{"label": "Fixture and U.S. viewing", "url": "https://www.paramountplus.com/sneak-peak/liverpool-vs-bournemouth-carabao-cup-quarterfinal-2026-how-to-watch/"}]),
        match("fa-3", "FA Cup", "Nottingham Forest", False,
              "2027-01-09", kickoff="2027-01-09T17:15:00Z",
              venue="City Ground",
              sources=[{"label": "FA Cup fixture details", "url": "https://www.liverpoolfc.com/news/nottingham-forest-liverpool-fa-cup-third-round-fixture-details"}]),
    ]

    matches = sorted(league + european + cup,
                     key=lambda m: (m["date"], m["kickoffUtc"] or "", m["id"]))
    document = {"season": "2026–27", "checkedAt": "2026-12-14T21:32:00Z",
                "matches": matches}
    output = Path(__file__).resolve().parents[1] / "web" / "app" / "matches.json"
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(document, ensure_ascii=False, indent=2) + "\n")
    print(f"Wrote {len(matches)} real matches to {output}")


if __name__ == "__main__":
    main()
