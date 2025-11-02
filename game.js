const apiUrl = "https://prog2700.onrender.com/threeinarow/sample";

const getPuzzleData = async () => {
    const promise = await fetch(apiUrl);
    const puzzleData = await promise.json();

    console.log(puzzleData);
}

getPuzzleData();