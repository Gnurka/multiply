# Agent notes

See `README.md` for what the app is. Keep this project small and static.

## Constraints

- Plain HTML/CSS/JS. No build step, dependencies or frameworks.
- No editable answer input: the in-page keypad replaces the iOS numpad. Keep it that way.
- The 1-minute round timer is the only timer (the 2-second results pause rides its tick). No sounds, accounts or storage; progress is session-only.
- Reuse the CSS variables in `style.css`.
- The start screen loops the first two row-0 frames of `elephant.png` on the `#elephant-preview` canvas; the results animation loops all 8 row-0 frames on the `#elephant` canvas in `app.js`. Both stop when their screen is hidden and respect `prefers-reduced-motion`.

## Code map

- `index.html`: one card with `#start-screen` (with `#elephant-preview`) and a hidden `#practice-screen`; `#results` (score, `#elephant` canvas, Play again) lives inside the practice screen.
- `app.js`: one `state` (`a`, `b`, `lastKey`, `correct`, `total`, `value`, `phase`, `deadline`, `restartAt`, `timerId`). Two canvas animators draw `elephant.png` row 0 with `requestAnimationFrame`: 2 frames at 500 ms/frame on the start screen, 8 at 125 ms/frame on the results screen (stopped on Play again), both static under `prefers-reduced-motion`. `nextQuestion()` avoids repeating an unordered fact and deliberately leaves the previous result line alone; keypad clicks are delegated on `#keypad`; `#action-key` only ever checks, and the next fact loads immediately (the result line is cleared on Start/Play again); keyboard digits/Backspace/Enter are ignored while practice is hidden or the round is over. The session-only timer is deadline-based (`Date.now()` vs `state.deadline`) so background-tab throttling can't stretch the round; hitting 0 adds `.is-over` to `#practice-screen` and shows `#results` (correct/wrong at once), then the same tick reveals Play again after `RESTART_DELAY_MS` by dropping `.is-waiting`.
- `style.css`: breakpoints at 480px and 360px (the longest equation, `10 × 10 = 100`, must fit).

## Verify

- `node --check app.js`
- Serve locally and check start + practice at ~390px and desktop, including `10 × 10 = 100`. For narrow headless-Chrome screenshots use CDP `Emulation.setDeviceMetricsOverride` (window width clamps at ~500px).
- On the results screen, check the elephant cycles through all 8 row-0 frames, stops on Play again, and reduced-motion shows a static frame.
- On the start screen, check only the first two row-0 frames alternate, stopping on Start; reduced-motion shows a static frame.

## Git

Feature branch → `git merge --squash` on `main` → one commit → push. Match existing style: 2 spaces, double quotes, semicolons.

Always stop and wait for the user's approval before committing. Once approved, commit and push.
