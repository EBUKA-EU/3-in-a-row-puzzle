

const sampleApiUrl = "https://prog2700.onrender.com/threeinarow/sample";
const randomApiUrl = "https://prog2700.onrender.com/threeinarow/random";

// store initail state
let initialState = [];

function displayPuzzle(puzzle) {

    const puzzleContainer = document.querySelector("#theGame");

    const table = document.createElement("table");

    //loop through the rows of the puzzle
    puzzle.forEach((row, rowIndex) => {
        //create a header row
        const headerRow = document.createElement('tr');

        // loop through each item(cell/column) in the row array
        row.forEach((cell, colIndex) => {
            //create a data cell for each item
            const cellData = document.createElement("td");

            // create attribute property for each cell using the js dataset method and save them for future reference
            cellData.dataset.row = rowIndex + 1;
            cellData.dataset.col = colIndex + 1;
            cellData.dataset.state = cell.currentState;
            cellData.dataset.correct = cell.correctState;
            cellData.dataset.locked = !cell.canToggle;

            // push the initial state into the initiaState Array
            initialState.push({
                row: rowIndex + 1,
                col: colIndex + 1,
                state: cell.currentState
            });

            // Set the initial visual state a player sees
            cellData.className = `state-${cell.currentState}`;
            if (!cell.canToggle) {
                cellData.classList.add("locked");
            } else {
                //update the cell to a new state when clicked
                cellData.addEventListener('click', () => {
                    cycleState(cellData)
                });
            }

            // append the cell to the row
            headerRow.appendChild(cellData);
        });

        // append the row to the table
        table.appendChild(headerRow);
    });

    // append the table to the div container
    puzzleContainer.appendChild(table);
}

const cycleState = (cellData) => {
    // skip locked cell
    if (cellData.dataset.locked === "true") return;

    // get the current state of the cell and convert to numbers
    let currentState = Number(cellData.dataset.state);

    // toggle between states
    let nextState = (currentState + 1) % 3 // use modulo to make sure I stay within 3 states

    // Then update the dataset attribute and class
    cellData.dataset.state = nextState;
    cellData.className = `state-${nextState}`;

    const progressMessage = document.querySelector("#progressMessage");
    if (progressMessage) {
        progressMessage.style.display = "none";
    }

    // showProgress(); // live checking as you play
    // disable game play while showing answer
    //if (showAnswer) return;
}


function showProgress() {
    const dataCells = document.querySelectorAll("td");
    let changedCells = [];
    let allChangedCorrect = true;
    let allCellFilled = true;

    dataCells.forEach(cell => {
        const currentState = Number(cell.dataset.state);
        const correctState = Number(cell.dataset.correct);
        const row = Number(cell.dataset.row);
        const col = Number(cell.dataset.col);

        const initial = initialState.find(init => (
            init.row === row && init.col === col
        ));

        if (initial && currentState !== initial.state) {
            changedCells.push({ currentState, correctState });
        }

        if (currentState === 0) {
            allCellFilled = false;
        }
    });

    changedCells.forEach(cell => {
        if (cell.currentState !== cell.correctState) {
            allChangedCorrect = false;
        }
    });

    const progressMessage = document.querySelector("#progressMessage");
    progressMessage.style.display = "block";
    progressMessage.className = "message";

    if (changedCells.length === 0) {
        progressMessage.innerText = "So far so good";
        progressMessage.classList.add("correct");
    } else if (allChangedCorrect && allCellFilled) {
        progressMessage.innerText = "You did it!!";
        progressMessage.classList.add("completed");
    } else if (allChangedCorrect) {
        progressMessage.innerText = "So far so good";
        progressMessage.classList.add("correct");
    } else {
        progressMessage.innerText = "Something is wrong";
        progressMessage.classList.add("incorrect");
    }

}



function showErrorCells() {
    const showError = document.querySelector("#showErrors").checked;
    const dataCells = document.querySelectorAll("td");

    dataCells.forEach(cell => {
        const currentState = Number(cell.dataset.state);
        const correctState = Number(cell.dataset.correct);
        const row = Number(cell.dataset.row);
        const col = Number(cell.dataset.col);

        const initial = initialState.find(init => (
            init.row === row && init.col === col
        ));

        const hasChanged = initial && currentState !== initial.state;
        const isIncorrect = currentState !== correctState;

        if (showError && hasChanged && isIncorrect) {
            cell.classList.add("highlightError");
        } else {
            cell.classList.remove("highlightError");
        }
    });
}



let timerInterval;
function startTimer(gridSize) {
    let duration;
     // Set duration based on grid size
    switch (gridSize) {
        case 6: duration = 120; break;
        case 8: duration = 180; break;
        case 10: duration = 240; break;
        case 12: duration = 300; break;
        case 14: duration = 360; break; 
        default: duration = 180;
    }

    const timerDisplay = document.querySelector("#timerDisplay");
    const progressMessage = document.querySelector("#progressMessage");

    clearInterval(timerInterval);

    timerInterval = setInterval(() => {
        const minutes = Math.floor(duration / 60);
        const seconds = duration % 60;
        timerDisplay.innerText = `Time Remaining: ${minutes}:${seconds < 10 ? '0' : ''}${seconds}`

        duration--;

        if (duration <= 0) {
            clearInterval(timerInterval);
            timerDisplay.innerText = "Time's up";
            progressMessage.innerText = "Time's up, You lose";
            progressMessage.className = "message incorrect";
        }
    }, 1000);
}


function resetGame(){
    const dataCells = document.querySelectorAll("td");
    dataCells.forEach(cell => {
        const row = Number(cell.dataset.row);
        const col = Number(cell.dataset.col);
        const initial = initialState.find(init => (
            init.row === row && init.col === col
        ));
        if (initial && cell.dataset.locked === "false") {
            cell.dataset.state = initial.state;
            cell.className = `state-${initial.state}`;
        }

        if (cell.dataset.locked === "true") {
            cell.classList.add("locked");
        }

        // Disable interaction
        cell.style.pointerEvents = "auto";
    });

    // clear progress message
    document.querySelector("#progressMessage").style.display = "none";
    // stop timer
    clearInterval(timerInterval);
    document.querySelector("#timerDisplay").innerText = "";
    // reset error cells
    document.querySelector("#showErrors").checked = false;
    showErrorCells();

    document.querySelector("#startGame").disabled = false;
    document.querySelector("#checkProgress").disabled = false;

}

let gameOver = false;
function showAnswer() {
    const confirmReveal = window.confirm("Are you sure you want to reveal the answer? This will end the game.");

    if (!confirmReveal) return;

    const dataCells = document.querySelectorAll("td");

    dataCells.forEach(cell => {
        const correctState = cell.dataset.correct;
        cell.dataset.state = correctState;
        cell.className = `state-${correctState}`;
        if (cell.dataset.locked === "true") {
            cell.classList.add("locked");
        }


        // Disable interaction
        cell.style.pointerEvents = "none";
    });

    // Stop timer and clear messages
    clearInterval(timerInterval);
    document.querySelector("#timerDisplay").innerText = "";
    document.querySelector("#progressMessage").innerText = "Answer revealed. Game over.";
    document.querySelector("#progressMessage").className = "message completed";
    document.querySelector("#progressMessage").style.display = "block";

    // Hide error
    document.querySelector("#showErrors").checked = false;
    showErrorCells();

    gameOver = true;
    document.querySelector("#startGame").disabled = true;
    document.querySelector("#checkProgress").disabled = true;
}



const getPuzzleData = async () => {
    const promise = await fetch(sampleApiUrl);
    const apiData = await promise.json();

    // have glimpse of my api data in the browser console
    console.log(apiData.rows);

    // call the function that writes to the dom
    displayPuzzle(apiData.rows);

    // select the game container
    const puzzleContainer = document.querySelector("#theGame");


    // Create a control panel div
    const controlPanel = document.createElement("div");
    controlPanel.id = "controlPanel";

    // create a check button element
    const checkButton = document.createElement("button");
    checkButton.innerText = "Check Progress"
    checkButton.id = 'checkProgress';

    // create error checkbox
    const errorToggle = document.createElement("label");
    errorToggle.innerHTML = `<input type="checkbox" id="showErrors" /> Show Errors`;

    // create a display message container
    const progressMessage = document.createElement("div");
    progressMessage.id = "progressMessage"

    // Create Start Game button
    const startButton = document.createElement("button");
    startButton.innerText = "Start Game";
    startButton.id = "startGame";

    // Create timer display
    const timerDisplay = document.createElement("div");
    timerDisplay.id = "timerDisplay";

    //create a reset button
    const resetButton = document.createElement("button");
    resetButton.innerText = "Reset Game";
    resetButton.id = "resetGame"

    // create a show answer button
    const answerButton = document.createElement("button");
    answerButton.innerText = "Show Answer";
    answerButton.id = "showAnswer";

    //create a conatiner for message button and progress message
    const messageContainer = document.createElement("div");
    messageContainer.id = "messageContainer";
    messageContainer.appendChild(checkButton);
    messageContainer.appendChild(progressMessage);

    //create a timer container
    const timerContainer = document.createElement("div");
    timerContainer.id = "timerContainer";
    timerContainer.appendChild(startButton);
    timerContainer.appendChild(timerDisplay);

    // append these newly created elements to the panel
    controlPanel.appendChild(timerContainer);
    controlPanel.appendChild(messageContainer);
    controlPanel.appendChild(resetButton);
    controlPanel.appendChild(answerButton);
    controlPanel.appendChild(errorToggle);

    // append the control to the puzzle container
    puzzleContainer.appendChild(controlPanel);

    // add an event listeners to elements that trigger my functions
    checkButton.addEventListener('click', showProgress);
    document.querySelector("#showErrors").addEventListener('change', showErrorCells);
    startButton.addEventListener("click", () => startTimer(apiData.rows.length));
    resetButton.addEventListener('click', resetGame);
    answerButton.addEventListener('click', showAnswer);

}

getPuzzleData();