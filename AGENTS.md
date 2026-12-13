# Agent notes

Read `README.md` first for the product overview. This file is the quick orientation for a new session: what the app is, which constraints must hold, and how to verify changes.

## What this is

A static multiplication-table practice app for an 8–10 year old. No framework, no package manager, no build step, no dependencies. Served by GitHub Pages from the root of `main`: https://gnurka.github.io/multiply/

## Constraints (please keep)

- Plain HTML/CSS/JS only. Don't introduce a build step, npm dependencies or a framework without the owner asking.
- The UI must stay usable on an iPhone: **never reintroduce an editable text input for the answer** — the native numpad is what we replaced. Use the on-page keypad.
- Keep it calm and simple: no timers, sounds, ads, accounts or storage unless requested. Progress is session-only by design.
- Palette and spacing live in CSS variables in `style.css`; reuse them instead of hardcoding new colours.
- The elephant animation is self-contained in `elephant.svg` (CSS inside the SVG, with a `prefers-reduced-motion` rule) because external CSS cannot reach inside an `<img>`-embedded SVG.

## Code map

- `index.html`: two sections inside one card — `#start-screen` (visible) and `#practice-screen` (`hidden`). No page navigation.
- `app.js`: single `state` object (`a`, `b`, `lastKey`, `correct`, `total`, `value`, `phase: "asking" | "done"`).
  - `nextQuestion()` picks random factors 1–10, avoids repeating the same unordered fact, clears feedback/answer.
  - Keypad clicks are delegated on `#keypad`; digits and backspace update `state.value`, the `#action-key` toggles Check → Next.
  - Physical keyboard (digits, Backspace, Enter) is handled on `document` but ignored while `#practice-screen` is hidden, so Enter can still activate the Start button.
  - `startPractice()` resets score/last fact, swaps screens, focuses the practice section.
- `style.css`: mobile-first tweaks at `max-width: 480px`, plus a `max-width: 360px` adjustment so the longest equation (`10 × 10 = 100`) fits.
- `elephant.svg`: standalone 200×180 SVG mascot with gradients, tusks and a 3s bob.

## Verifying a change

1. `node --check app.js`
2. `python3 -m http.server` and open http://localhost:8000, or use headless Chrome screenshots:
   - Check the start screen, click `#start-button`, then check practice at ~390px (iPhone) and 1280px (desktop).
   - Headless Chrome clamps its layout width to ~500px, so for narrow viewports use CDP `Emulation.setDeviceMetricsOverride` rather than `--window-size` alone.
   - Also check the widest case: set `#question` to `10 × 10 =` and `#answer` to `100` — it must not clip the card.
3. After merging to `main`, confirm the live page contains the new markup (Pages rebuilds in about a minute).

## Git workflow

- Branch from `main` (`feature/<name>`), commit, push.
- Merge with `git merge --squash feature/<name>` on `main`, then a single descriptive commit and `git push`. Avoid force-pushes to `main`.
- Match existing style: 2-space indent, double quotes, semicolons, small pure-ish functions.
