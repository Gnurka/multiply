const questionEl = document.getElementById("question");
const answerEl = document.getElementById("answer");
const keypadEl = document.getElementById("keypad");
const actionKeyEl = document.getElementById("action-key");
const feedbackEl = document.getElementById("feedback");
const scoreEl = document.getElementById("score");
const startScreenEl = document.getElementById("start-screen");
const practiceScreenEl = document.getElementById("practice-screen");
const startButtonEl = document.getElementById("start-button");
const elephantPreviewEl = document.getElementById("elephant-preview");
const elephantEl = document.getElementById("elephant");
const timerEl = document.getElementById("timer");
const resultsEl = document.getElementById("results");
const resultCorrectEl = document.getElementById("result-correct");
const resultWrongEl = document.getElementById("result-wrong");
const restartButtonEl = document.getElementById("restart-button");

const ROUND_SECONDS = 60;
// The results screen shows the score at once; Play again follows a beat later.
const RESTART_DELAY_MS = 2000;

// Row 0 of elephant.png is the 8-frame confetti/trunk-trumpet loop.
const ELEPHANT_COLS = 8;
const ELEPHANT_ROWS = 4;
const ELEPHANT_FRAME_MS = 125;
const START_ELEPHANT_FRAME_MS = 500;
// Trim 1px each side so a confetti sliver at a cell edge doesn't leak into the next frame.
const ELEPHANT_TRIM = 1;

const elephantPreviewCtx = elephantPreviewEl.getContext("2d");
const elephantCtx = elephantEl.getContext("2d");
const elephantImage = new Image();
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let elephantImageRequested = false;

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

function loadElephantImage() {
  if (elephantImageRequested) {
    return;
  }

  elephantImageRequested = true;
  elephantImage.src = "elephant.png";
}

function drawElephantFrame(ctx, canvas, frame) {
  const frameWidth = elephantImage.naturalWidth / ELEPHANT_COLS;
  const frameHeight = elephantImage.naturalHeight / ELEPHANT_ROWS;
  const cropWidth = frameWidth - ELEPHANT_TRIM * 2;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(
    elephantImage,
    frame * frameWidth + ELEPHANT_TRIM,
    0,
    cropWidth,
    frameHeight,
    0,
    0,
    canvas.width,
    canvas.height,
  );
}

function createElephantAnimation(canvas, ctx, frameCount, frameMs, isVisible) {
  let frameId = null;
  let startTime = null;
  let lastFrame = -1;

  function stop() {
    if (frameId !== null) {
      cancelAnimationFrame(frameId);
      frameId = null;
    }
  }

  function tick(timestamp) {
    if (!isVisible()) {
      stop();
      return;
    }

    if (startTime === null) {
      startTime = timestamp;
    }

    const frame =
      Math.floor((timestamp - startTime) / frameMs) % frameCount;

    if (frame !== lastFrame) {
      drawElephantFrame(ctx, canvas, frame);
      lastFrame = frame;
    }

    frameId = requestAnimationFrame(tick);
  }

  function start() {
    if (!isVisible()) {
      return;
    }

    loadElephantImage();

    if (!elephantImage.complete || elephantImage.naturalWidth === 0) {
      return;
    }

    if (reduceMotion.matches) {
      stop();
      drawElephantFrame(ctx, canvas, 0);
      return;
    }

    if (frameId !== null) {
      return;
    }

    drawElephantFrame(ctx, canvas, 0);
    startTime = null;
    lastFrame = 0;
    frameId = requestAnimationFrame(tick);
  }

  return { start, stop };
}

const startElephant = createElephantAnimation(
  elephantPreviewEl,
  elephantPreviewCtx,
  2,
  START_ELEPHANT_FRAME_MS,
  () => !startScreenEl.hidden,
);
const resultsElephant = createElephantAnimation(
  elephantEl,
  elephantCtx,
  ELEPHANT_COLS,
  ELEPHANT_FRAME_MS,
  () => !resultsEl.hidden,
);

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
  resultsElephant.start();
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
  startElephant.stop();
  resultsElephant.stop();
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
elephantImage.addEventListener("load", () => {
  startElephant.start();
  resultsElephant.start();
});
reduceMotion.addEventListener("change", () => {
  startElephant.start();
  resultsElephant.start();
});
loadElephantImage();
