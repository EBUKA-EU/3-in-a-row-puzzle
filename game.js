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
            cellData.className = `state - ${cell.currentState}`;
            if (!cell.canToggle) {
                cellData.classList.add("locked");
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




const getPuzzleData = async () => {
    const promise = await fetch(apiUrl);
    const apiData = await promise.json();

    console.log(apiData.rows);
}

getPuzzleData();