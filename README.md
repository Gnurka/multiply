# Multiplication Practice

A no-dependency web app for an 8–10 year old to practise the 1–10 tables. No sounds, accounts or saved progress.

**Live:** https://gnurka.github.io/multiply/

## How it works

1. Press **Start practice** on the elephant start screen. A 1-minute timer starts counting down.
2. Answer the random fact (`7 × 8 =`) with the on-screen keypad (or keyboard digits), then **Check**/**Enter**.
3. Feedback appears immediately under the keypad and stays there; the next fact loads straight away, with no Next button. The score is correct out of attempts for the round and resets on Start, Play again or reload.
4. When the timer reaches `00:00`, the round ends and shows how many answers were correct and wrong; **Play again** appears two seconds later and starts a fresh 1-minute round.

`a × b` and `b × a` count as the same fact, so it never repeats back-to-back. Answers are capped at 3 digits. The answer is deliberately not a text input — the in-page keypad replaced the iOS numpad.

## Run

Open `index.html`, or run `python3 -m http.server` and visit http://localhost:8000.

## Files

- `index.html` – start and practice screens
- `style.css` – layout, palette variables, responsive rules
- `app.js` – questions, keypad, checking, score
- `elephant.png` – elephant spritesheet (first two frames animated on the start screen; row 0 animated on the results screen)

## Deploy

Static files hosted by GitHub Pages from the root of `main`; pushes rebuild in about a minute. Work on `feature/...` branches and squash-merge into `main`.
