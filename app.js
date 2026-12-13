const questionEl = document.getElementById("question");
const answerEl = document.getElementById("answer");
const keypadEl = document.getElementById("keypad");
const actionKeyEl = document.getElementById("action-key");
const feedbackEl = document.getElementById("feedback");
const scoreEl = document.getElementById("score");
const startScreenEl = document.getElementById("start-screen");
const practiceScreenEl = document.getElementById("practice-screen");
const startButtonEl = document.getElementById("start-button");

const state = {
  a: 0,
  b: 0,
  lastKey: null,
  correct: 0,
  total: 0,
  value: "",
  phase: "asking", // "asking" | "done"
};

function randomFactor() {
  return Math.floor(Math.random() * 10) + 1;
}

function renderAnswer() {
  answerEl.textContent = state.value === "" ? "?" : state.value;
  answerEl.classList.toggle("is-empty", state.value === "");
}

function setKeysLocked(locked) {
  keypadEl.querySelectorAll("button").forEach((button) => {
    if (button === actionKeyEl) {
      return;
    }
    button.disabled = locked;
  });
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
  feedbackEl.textContent = "";
  feedbackEl.className = "feedback";
  actionKeyEl.textContent = "Check";
  setKeysLocked(false);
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
  if (state.value === "") {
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

  state.phase = "done";
  actionKeyEl.textContent = "Next";
  setKeysLocked(true);
  actionKeyEl.focus();
}

function submit() {
  if (state.phase === "done") {
    nextQuestion();
  } else {
    checkAnswer();
  }
}

function startPractice() {
  state.correct = 0;
  state.total = 0;
  state.lastKey = null;
  state.value = "";

  scoreEl.textContent = "0 of 0 correct";
  startScreenEl.hidden = true;
  practiceScreenEl.hidden = false;
  practiceScreenEl.focus();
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
  if (practiceScreenEl.hidden) {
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
