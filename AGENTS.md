# Agent notes

See `README.md` for what the app is. Keep this project small and static.

## Constraints

- Plain HTML/CSS/JS. No build step, dependencies or frameworks.
- No editable answer input: the in-page keypad replaces the iOS numpad. Keep it that way.
- The 1-minute round timer is the only timer (the 2-second results pause rides its tick). No sounds, accounts or storage; progress is session-only.
- Reuse the CSS variables in `style.css`.
- The animation lives inside `elephant.svg` and `elephant-confetti.svg` (external CSS can't reach an `<img>` SVG); keep their `prefers-reduced-motion` rules.

## Code map

- `index.html`: one card with `#start-screen` and a hidden `#practice-screen`; `#results` (score, confetti elephant, Play again) lives inside the practice screen.
- `app.js`: one `state` (`a`, `b`, `lastKey`, `correct`, `total`, `value`, `phase`, `deadline`, `restartAt`, `timerId`). `nextQuestion()` avoids repeating an unordered fact and deliberately leaves the previous result line alone; keypad clicks are delegated on `#keypad`; `#action-key` only ever checks, and the next fact loads immediately (the result line is cleared on Start/Play again); keyboard digits/Backspace/Enter are ignored while practice is hidden or the round is over. The session-only timer is deadline-based (`Date.now()` vs `state.deadline`) so background-tab throttling can't stretch the round; hitting 0 adds `.is-over` to `#practice-screen` and shows `#results` (correct/wrong at once), then the same tick reveals Play again after `RESTART_DELAY_MS` by dropping `.is-waiting`.
- `style.css`: breakpoints at 480px and 360px (the longest equation, `10 × 10 = 100`, must fit).

## Verify

- `node --check app.js`
- Serve locally and check start + practice at ~390px and desktop, including `10 × 10 = 100`. For narrow headless-Chrome screenshots use CDP `Emulation.setDeviceMetricsOverride` (window width clamps at ~500px).
- On the results screen, check the confetti spray loops and that reduced-motion leaves it static.

## Git

Feature branch → `git merge --squash` on `main` → one commit → push. Match existing style: 2 spaces, double quotes, semicolons.

Always stop and wait for the user's approval before committing. Once approved, commit and push.
