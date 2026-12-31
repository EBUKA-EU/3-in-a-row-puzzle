const API_URL = "https://prog2700.onrender.com/threeinarow/random";

// Seconds allowed for each grid size
const DURATIONS = { 6: 120, 8: 180, 10: 240, 12: 300, 14: 360 };
const DEFAULT_DURATION = 180;

// ==== Puzzle rules (no page access, so they can be tested) ====

// Turn the API rows into the cells used by the game
function createCells(rows) {
  return rows.map((row) =>
    row.map((cell) => ({
      state: cell.currentState,
      initial: cell.currentState,
      correct: cell.correctState,
      locked: !cell.canToggle,
    })),
  );
}

// Move a cell to its next state: empty, blue, white, then empty again
function cycleState(cell) {
  if (!cell.locked) {
    cell.state = (cell.state + 1) % 3;
  }
}

// A cell only counts as wrong once the player has changed it
function isWrong(cell) {
  return cell.state !== cell.initial && cell.state !== cell.correct;
}

// Work out how the player is doing: "solved", "wrong" or "good"
function getProgress(cells) {
  const allCells = cells.flat();
  if (allCells.every((cell) => cell.state === cell.correct)) return "solved";
  return allCells.some(isWrong) ? "wrong" : "good";
}

function getDuration(gridSize) {
  return DURATIONS[gridSize] ?? DEFAULT_DURATION;
}

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

// ==== Game state ====

let cells = [];
let gameOver = false;
let timerInterval;

// ==== Drawing the page ====

function createElement(tag, id, text = "") {
  const element = document.createElement(tag);
  element.id = id;
  element.innerText = text;
  return element;
}

function displayPuzzle() {
  const table = document.createElement("table");

  cells.forEach((row) => {
    const tableRow = document.createElement("tr");

    row.forEach((cell) => {
      // keep the element with its cell so it can be redrawn later
      cell.element = document.createElement("td");
      cell.element.addEventListener("click", () => handleCellClick(cell));
      tableRow.appendChild(cell.element);
    });

    table.appendChild(tableRow);
  });

  document.querySelector("#theGame").appendChild(table);
}

function displayControls() {
  const controlPanel = createElement("div", "controlPanel");

  const timerContainer = createElement("div", "timerContainer");
  const startButton = createElement("button", "startGame", "Start Game");
  timerContainer.append(startButton, createElement("div", "timerDisplay"));

  const messageContainer = createElement("div", "messageContainer");
  const checkButton = createElement("button", "checkProgress", "Check Progress");
  messageContainer.append(checkButton, createElement("div", "progressMessage"));

  const resetButton = createElement("button", "resetGame", "Reset Game");
  const answerButton = createElement("button", "showAnswer", "Show Answer");

  const errorToggle = document.createElement("label");
  errorToggle.innerHTML = `<input type="checkbox" id="showErrors" /> Show Errors`;

  controlPanel.append(
    timerContainer,
    messageContainer,
    resetButton,
    answerButton,
    errorToggle,
  );
  document.querySelector("#theGame").appendChild(controlPanel);

  startButton.addEventListener("click", startTimer);
  checkButton.addEventListener("click", showProgress);
  resetButton.addEventListener("click", resetGame);
  answerButton.addEventListener("click", showAnswer);
  errorToggle.addEventListener("change", drawCells);
}

// Update every cell to match the game state
function drawCells() {
  const showErrors = document.querySelector("#showErrors").checked;

  cells.flat().forEach((cell) => {
    cell.element.className = `state-${cell.state}`;
    cell.element.classList.toggle("locked", cell.locked);
    cell.element.classList.toggle("highlightError", showErrors && isWrong(cell));
    cell.element.style.pointerEvents = gameOver ? "none" : "auto";
  });
}

function showMessage(text, type = "") {
  const progressMessage = document.querySelector("#progressMessage");
  progressMessage.innerText = text;
  progressMessage.className = `message ${type}`;
}

// ==== Player actions ====

function handleCellClick(cell) {
  if (gameOver) return;
  cycleState(cell);
  showMessage("");
  drawCells();
}

function showProgress() {
  const progress = getProgress(cells);

  if (progress === "solved") {
    endGame("You did it!!", "completed");
  } else if (progress === "wrong") {
    showMessage("Something is wrong", "incorrect");
  } else {
    showMessage("So far so good", "correct");
  }
}

function startTimer() {
  // the button stays disabled until a reset, so the countdown can't be restarted
  document.querySelector("#startGame").disabled = true;

  const timerDisplay = document.querySelector("#timerDisplay");
  const endTime = Date.now() + getDuration(cells.length) * 1000;

  const updateTimer = () => {
    // use the clock, because browsers slow down timers in background tabs
    const secondsLeft = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
    timerDisplay.innerText = `Time Remaining: ${formatTime(secondsLeft)}`;

    if (secondsLeft === 0) {
      endGame("Time's up, You lose", "incorrect");
      timerDisplay.innerText = "Time's up";
    }
  };

  timerInterval = setInterval(updateTimer, 1000);
  updateTimer();
}

function showAnswer() {
  const confirmReveal = window.confirm(
    "Are you sure you want to reveal the answer? This will end the game.",
  );
  if (!confirmReveal) return;

  cells.flat().forEach((cell) => (cell.state = cell.correct));
  document.querySelector("#timerDisplay").innerText = "";
  endGame("Answer revealed. Game over.", "completed");
}

// Stop the timer and lock the board until the player resets
function endGame(text, type) {
  setGameOver(true);
  showMessage(text, type);
}

function resetGame() {
  cells.flat().forEach((cell) => (cell.state = cell.initial));
  document.querySelector("#timerDisplay").innerText = "";
  setGameOver(false);
  showMessage("");
}

function setGameOver(isOver) {
  gameOver = isOver;
  clearInterval(timerInterval);
  document.querySelector("#startGame").disabled = isOver;
  document.querySelector("#checkProgress").disabled = isOver;
  document.querySelector("#showAnswer").disabled = isOver;
  document.querySelector("#showErrors").checked = false;
  drawCells();
}

// ==== Loading a puzzle ====

async function loadGame() {
  const container = document.querySelector("#theGame");
  const status = createElement(
    "p",
    "loadStatus",
    "Loading puzzle... The server can take up to a minute to wake up.",
  );
  container.replaceChildren(status);

  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error(`Puzzle API returned status ${response.status}`);
    }
    cells = createCells((await response.json()).rows);
  } catch (error) {
    console.error(error);
    status.innerText = "Couldn't load a puzzle.";
    const retryButton = createElement("button", "retryLoad", "Try Again");
    retryButton.addEventListener("click", loadGame);
    container.appendChild(retryButton);
    return;
  }

  container.replaceChildren();
  displayPuzzle();
  displayControls();
  drawCells();
}

if (typeof document !== "undefined") {
  document.title = "Three-in-a-Row Puzzle";
  loadGame();
} else {
  // loaded by the tests in Node, which has no page
  module.exports = {
    createCells,
    cycleState,
    isWrong,
    getProgress,
    getDuration,
    formatTime,
  };
}
