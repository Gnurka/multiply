# Multiplication Practice

A small web app for an 8–10 year old to practise the 1–10 multiplication tables. It is deliberately simple: no timers, sounds, accounts or saved progress — just questions, instant feedback and a session score.

**Live:** https://gnurka.github.io/multiply/

## How it works

1. The app opens on a start screen with an elephant mascot and a **Start practice** button.
2. Each round shows a random fact (`7 × 8 =`). Answer with the on-screen number pad — or a physical keyboard — and press **Check** (or **Enter**).
3. Correct answers show “Correct!”; wrong ones show the right answer. The key becomes **Next** for the following question.
4. The score counts correct answers out of attempts for the session. It resets when **Start practice** is pressed or the page is reloaded.

Details:

- Both `a × b` and `b × a` count as the same fact, so the same fact never appears twice in a row.
- Answers are capped at 3 digits; leading zeros are replaced.
- The practice screen never uses a text input, because the iOS keyboard/numpad looks bad for this use case. The in-page keypad is the primary input.

## Run it

Open `index.html` directly in a browser, or serve the folder locally:

```sh
python3 -m http.server
```

Then visit http://localhost:8000.

## Files

- `index.html` – start screen and practice screen markup
- `style.css` – layout, palette (CSS variables) and responsive rules
- `app.js` – question generation, keypad input, answer checking, scoring
- `elephant.svg` – start-screen mascot, including its own bobbing animation

## Deploying

The app is plain static files, hosted with GitHub Pages from the root of `main`. Pushing to `main` triggers a rebuild; the live site updates within a minute or so. Feature work happens on a `feature/...` branch and is squash-merged into `main`.
