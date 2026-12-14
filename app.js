const questionEl = document.getElementById("question");
const answerEl = document.getElementById("answer");
const keypadEl = document.getElementById("keypad");
const actionKeyEl = document.getElementById("action-key");
const feedbackEl = document.getElementById("feedback");
const scoreEl = document.getElementById("score");
const startScreenEl = document.getElementById("start-screen");
const practiceScreenEl = document.getElementById("practice-screen");
const startButtonEl = document.getElementById("start-button");
const timerEl = document.getElementById("timer");
const resultsEl = document.getElementById("results");
const resultCorrectEl = document.getElementById("result-correct");
const resultWrongEl = document.getElementById("result-wrong");
const restartButtonEl = document.getElementById("restart-button");

const ROUND_SECONDS = 60;
// The results screen shows the score at once; Play again follows a beat later.
const RESTART_DELAY_MS = 2000;

const state = {
  a: 0,
  b: 0,
  lastKey: null,
  correct: 0,
  total: 0,
  value: "",
  phase: "asking", // "asking" | "over"
  deadline: 0,
  restartAt: 0,
  timerId: null,
};

function randomFactor() {
  return Math.floor(Math.random() * 10) + 1;
}

function renderAnswer() {
  answerEl.textContent = state.value === "" ? "?" : state.value;
  answerEl.classList.toggle("is-empty", state.value === "");
}

function nextQuestion() {
  let a;
  let b;
  let key;

  do {
    a = randomFactor();
    b = randomFactor();
    // Treat 7×8 and 8×7 as the same fact so it never repeats straight away.
    key = `${Math.min(a, b)}x${Math.max(a, b)}`;
  } while (key === state.lastKey);

  if (Math.random() < 0.5) {
    [a, b] = [b, a];
  }

  state.a = a;
  state.b = b;
  state.lastKey = key;
  state.value = "";
  state.phase = "asking";

  questionEl.textContent = `${a} × ${b} =`;
  renderAnswer();
}

function appendDigit(digit) {
  if (state.phase !== "asking" || state.value.length >= 3) {
    return;
  }

  if (state.value === "0") {
    state.value = "";
  }

  state.value += digit;
  renderAnswer();
}

function backspace() {
  if (state.phase !== "asking") {
    return;
  }

  state.value = state.value.slice(0, -1);
  renderAnswer();
}

function checkAnswer() {
  if (state.phase !== "asking" || state.value === "") {
    return;
  }

  const expected = state.a * state.b;
  const isCorrect = Number(state.value) === expected;

  state.total += 1;
  if (isCorrect) {
    state.correct += 1;
    feedbackEl.textContent = "Correct!";
    feedbackEl.className = "feedback correct";
  } else {
    feedbackEl.textContent = `Not quite — ${state.a} × ${state.b} = ${expected}`;
    feedbackEl.className = "feedback wrong";
  }

  scoreEl.textContent = `${state.correct} of ${state.total} correct`;

  // The result stays visible under the keypad; the next fact loads straight away.
  nextQuestion();
}

function submit() {
  if (state.phase !== "asking") {
    return;
  }

  checkAnswer();
}

function formatTime(seconds) {
  const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
  const secs = String(seconds % 60).padStart(2, "0");
  return `${minutes}:${secs}`;
}

function remainingSeconds() {
  return Math.max(0, Math.ceil((state.deadline - Date.now()) / 1000));
}

function renderTimer() {
  const remaining = remainingSeconds();

  timerEl.textContent = formatTime(remaining);
  timerEl.classList.toggle("is-low", remaining > 0 && remaining <= 10);
  return remaining;
}

function stopTimer() {
  if (state.timerId !== null) {
    clearInterval(state.timerId);
    state.timerId = null;
  }
}

function timeUp() {
  state.phase = "over";
  state.restartAt = Date.now() + RESTART_DELAY_MS;

  timerEl.textContent = "00:00";
  timerEl.classList.remove("is-low");
  resultCorrectEl.textContent = state.correct;
  resultWrongEl.textContent = state.total - state.correct;
  practiceScreenEl.classList.add("is-over");
  resultsEl.hidden = false;
  resultsEl.classList.add("is-waiting");
}

function showRestart() {
  stopTimer();
  resultsEl.classList.remove("is-waiting");
  restartButtonEl.focus();
}

function startTimer() {
  stopTimer();
  state.deadline = Date.now() + ROUND_SECONDS * 1000;
  timerEl.classList.remove("is-low");
  renderTimer();
  state.timerId = setInterval(() => {
    // Keep the tick alive through the results pause; it holds the only timer.
    if (state.phase === "over") {
      if (Date.now() >= state.restartAt) {
        showRestart();
      }
      return;
    }

    if (renderTimer() === 0) {
      timeUp();
    }
  }, 250);
}

function startPractice() {
  state.correct = 0;
  state.total = 0;
  state.lastKey = null;
  state.value = "";

  scoreEl.textContent = "0 of 0 correct";
  feedbackEl.textContent = "";
  feedbackEl.className = "feedback";
  resultsEl.hidden = true;
  resultsEl.classList.remove("is-waiting");
  practiceScreenEl.classList.remove("is-over");
  startScreenEl.hidden = true;
  practiceScreenEl.hidden = false;
  practiceScreenEl.focus();
  startTimer();
  nextQuestion();
}

keypadEl.addEventListener("click", (event) => {
  const button = event.target.closest("button");

  if (!button) {
    return;
  }

  if (button.dataset.digit !== undefined) {
    appendDigit(button.dataset.digit);
  } else if (button.id === "delete-key") {
    backspace();
  } else if (button === actionKeyEl) {
    submit();
  }
});

// Physical keyboard support (laptops/desktops).
document.addEventListener("keydown", (event) => {
  if (practiceScreenEl.hidden || state.phase === "over") {
    return;
  }

  if (event.key === "Enter") {
    event.preventDefault();
    submit();
    return;
  }

  if (state.phase !== "asking") {
    return;
  }

  if (/^[0-9]$/.test(event.key)) {
    event.preventDefault();
    appendDigit(event.key);
  } else if (event.key === "Backspace") {
    event.preventDefault();
    backspace();
  }
});

startButtonEl.addEventListener("click", startPractice);
restartButtonEl.addEventListener("click", startPractice);
