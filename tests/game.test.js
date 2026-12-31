const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const {
  createCells,
  cycleState,
  isWrong,
  getProgress,
  getDuration,
  formatTime,
} = require("../game.js");

// One locked cell and three to fill in, in the format the API returns
function newPuzzle() {
  return createCells([
    [
      { currentState: 1, correctState: 1, canToggle: false },
      { currentState: 0, correctState: 2, canToggle: true },
    ],
    [
      { currentState: 0, correctState: 2, canToggle: true },
      { currentState: 0, correctState: 1, canToggle: true },
    ],
  ]);
}

function solve(cells) {
  cells.flat().forEach((cell) => (cell.state = cell.correct));
}

describe("cycleState", () => {
  it("goes through all three states and back to empty", () => {
    const cell = newPuzzle()[0][1];
    const states = [1, 2, 3].map(() => {
      cycleState(cell);
      return cell.state;
    });
    assert.deepEqual(states, [1, 2, 0]);
  });

  it("doesn't change a locked cell", () => {
    const cell = newPuzzle()[0][0];
    cycleState(cell);
    assert.equal(cell.state, 1);
  });
});

describe("isWrong", () => {
  it("only flags cells the player filled in incorrectly", () => {
    const cell = newPuzzle()[0][1];
    assert.equal(isWrong(cell), false);
    cycleState(cell);
    assert.equal(isWrong(cell), true);
    cycleState(cell);
    assert.equal(isWrong(cell), false);
  });
});

describe("getProgress", () => {
  it("is good for a new or partly correct puzzle", () => {
    const cells = newPuzzle();
    assert.equal(getProgress(cells), "good");
    cells[0][1].state = 2;
    assert.equal(getProgress(cells), "good");
  });

  it("is wrong when any filled cell is incorrect", () => {
    const cells = newPuzzle();
    solve(cells);
    cells[1][1].state = 2;
    assert.equal(getProgress(cells), "wrong");
  });

  it("is solved only when every cell is correct", () => {
    const cells = newPuzzle();
    solve(cells);
    assert.equal(getProgress(cells), "solved");
    cells[1][1].state = 0;
    assert.equal(getProgress(cells), "good");
  });
});

describe("timer", () => {
  it("gives more time for larger grids", () => {
    assert.deepEqual([6, 8, 10, 12, 14].map(getDuration), [120, 180, 240, 300, 360]);
    assert.equal(getDuration(7), 180);
  });

  it("formats seconds as minutes and seconds", () => {
    assert.equal(formatTime(120), "2:00");
    assert.equal(formatTime(65), "1:05");
    assert.equal(formatTime(0), "0:00");
  });
});
