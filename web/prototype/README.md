# Match companion UI prototype

**Question:** Which layout makes it easiest to find the next Liverpool match, browse the season, see final scores, and open a confirmed U.S. viewing service?

Three structurally different variants share one page and switch through `?variant=A`, `?variant=B`, or `?variant=C`. The bottom switcher also supports left and right arrow keys.

Run from the repository root:

```sh
make prototype
```

Then open <http://localhost:8000/?variant=A>.

All fixtures and viewing assignments are **illustrative only**. This is throwaway design code. It does not fetch match data or verify streaming availability.
The example service and source buttons open an explanation inside the prototype; they do not claim that a real match is available on that service.

- **A — Matchday:** next match first, then a season list.
- **B — Fixture board:** dense list with a selected match detail panel.
- **C — Season timeline:** chronological story with large match cards.

Compare the mobile and desktop layouts, then choose a variant or describe which parts to combine. The winner will be rebuilt as the real app; this route will stay on the prototype branch.
