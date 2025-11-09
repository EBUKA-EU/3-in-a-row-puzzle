
const apiUrl = "https://prog2700.onrender.com/threeinarow/random";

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
    if(progressMessage) {
        progressMessage.style.display = "none";
    }

    // showProgress();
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


const getPuzzleData = async () => {
    const promise = await fetch(apiUrl);
    const apiData = await promise.json();

    // have glimpse of my api data in the browser console
    console.log(apiData.rows); 

    // call the function that writes to the dom
    displayPuzzle(apiData.rows);

    // create a check button element
    const checkButton  = document.createElement("button");
    checkButton.innerText = "Check Progress"
    checkButton.id = 'checkProgress';

    
    const errorToggle = document.createElement("label");
    errorToggle.innerHTML = `<input type="checkbox" id="showErrors" /> Show Errors`;


    // create a display message container
    const progressMessage = document.createElement("div");
    progressMessage.id = "progressMessage"

    // append these newly created elements to the main div container
    const puzzleContainer = document.querySelector("#theGame");
    puzzleContainer.appendChild(checkButton);
    puzzleContainer.appendChild(errorToggle);
    puzzleContainer.appendChild(progressMessage);

    // add an event listeener on the buttons that triggers a display message function and that which highlight error cells
    checkButton.addEventListener('click', showProgress);
    document.querySelector("#showErrors").addEventListener('change', showErrorCells);
}

getPuzzleData();