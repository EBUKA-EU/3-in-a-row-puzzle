const apiUrl = "https://prog2700.onrender.com/threeinarow/sample";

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

            // create attribute property for each cell using the js dataset method
            cellData.dataset.row = rowIndex;
            cellData.dataset.col = colIndex;
            cellData.dataset.state = cell.currentState;
            cellData.dataset.correct = cell.correctState;
            cellData.dataset.locked = !cell.canToggle;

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
}


const getPuzzleData = async () => {
    const promise = await fetch(apiUrl);
    const apiData = await promise.json();

    // have glimpse of my api data in the browser console
    console.log(apiData.rows); 

    // call the function that writes to the dom
    displayPuzzle(apiData.rows);
}

getPuzzleData();