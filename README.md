# Three-in-a-Row Puzzle

## Live Demo

- https://3-in-a-row-puzzle.netlify.app/

## Project Description

Three-in-a-Row Puzzle is a browser-based logic game built with vanilla JavaScript, HTML, and CSS. The application fetches puzzle data from a remote API, renders the board dynamically using DOM manipulation, and allows players to solve puzzles by cycling each editable cell through valid states.

## Features

- Dynamic puzzle generation from a remote API endpoint
- Grid rendering fully generated in JavaScript (unobtrusive scripting)
- Click-to-cycle cell states across three values
- Locked starter cells that cannot be modified
- Progress checker with clear status messages:
  - So far so good
  - Something is wrong
  - You did it!!
- Optional incorrect-cell highlighting toggle
- Optional countdown timer based on the grid size, which stops when you win
- Reset functionality for replaying the current puzzle
- Answer reveal option that ends interaction
- Loading message, and a retry button if the puzzle API is unavailable

## How to Run

1. Clone or download this repository.
2. Open the project folder in Visual Studio Code.
3. Launch [index.html](index.html) in a browser.
4. Recommended: use the Live Server extension in VS Code for local development.

The first puzzle can take up to a minute to load, because the puzzle API runs on a server that sleeps when it isn't used.

## Tests

The puzzle rules have automated tests. They need Node.js 22 or newer, with nothing to install:

```bash
npm test
```

## Tech Stack

- HTML5
- CSS3
- JavaScript (ES6+, vanilla)
- Browser DOM APIs
- Fetch API

## Project Purpose

This project began as an academic programming assignment and has been completed and refined to portfolio standard as a clean, presentable demonstration project.

Key purposes of the project:

- Demonstrate practical DOM manipulation and event handling in vanilla JavaScript
- Show API-driven UI rendering without frontend frameworks
- Apply game-state management and user interaction logic in a maintainable codebase

## Future Improvements

- Add puzzle difficulty labels and filtering
- Add keyboard accessibility for cell interactions
- Add optional move counter and completion statistics
- Add local score/history persistence with browser storage
- Improve responsive layout for smaller mobile screens
