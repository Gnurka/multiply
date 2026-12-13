const questionEl = document.getElementById("question");
const formEl = document.getElementById("answer-form");
const answerEl = document.getElementById("answer");
const checkButtonEl = document.getElementById("check-button");
const feedbackEl = document.getElementById("feedback");
const scoreEl = document.getElementById("score");

const state = {
  a: 0,
  b: 0,
  lastKey: null,
  correct: 0,
  total: 0,
  phase: "asking", // "asking" | "done"
};

function randomFactor() {
  return Math.floor(Math.random() * 10) + 1;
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
  state.phase = "asking";

  questionEl.textContent = `${a} × ${b} =`;
  answerEl.value = "";
  answerEl.disabled = false;
  feedbackEl.textContent = "";
  feedbackEl.className = "feedback";
  checkButtonEl.textContent = "Check";
  answerEl.focus();
}

function checkAnswer() {
  const value = answerEl.value.trim();

  if (value === "") {
    answerEl.focus();
    return;
  }

  const expected = state.a * state.b;
  const isCorrect = Number(value) === expected;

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
  answerEl.disabled = true;
  checkButtonEl.textContent = "Next";
  checkButtonEl.focus();
}

formEl.addEventListener("submit", (event) => {
  event.preventDefault();

  if (state.phase === "done") {
    nextQuestion();
  } else {
    checkAnswer();
  }
});

// Digits only: ignore stray characters on devices with a full keyboard.
answerEl.addEventListener("input", () => {
  const digits = answerEl.value.replace(/\D/g, "");
  if (digits !== answerEl.value) {
    answerEl.value = digits;
  }
});

nextQuestion();
