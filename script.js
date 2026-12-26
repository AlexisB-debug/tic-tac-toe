const Player = (name, marker) => {
    return { name, marker };
};

const Gameboard = (() => {
    let board = ["", "", "", "", "", "", "", "", ""];

    const getBoard = () => [...board];

    const placeMark = (index, marker) => {
        if (index < 0 || index > 8 || board[index] !== "") {
            return false;
        }
        board[index] = marker;
        return true;
    };

    const reset = () => {
        board = ["", "", "", "", "", "", "", "", ""];
    };

    return { getBoard, placeMark, reset };
})();

const GameController = (() => {
    const players = [
        Player("Player 1", "X"),
        Player("Player 2", "O")
    ];
    let currentPlayerIndex = 0;

    const getCurrentPlayer = () => players[currentPlayerIndex];

    const playRound = (index) => {
        const currentPlayer = getCurrentPlayer();
        const moveSuccessful = Gameboard.placeMark(index, currentPlayer.marker);

        if (!moveSuccessful) return false;

        currentPlayerIndex = currentPlayerIndex === 0 ? 1 : 0;
        return true;
    };

    return { playRound, getCurrentPlayer };
})();

const DisplayController = (() => {
    const cells = document.querySelectorAll(".cell");

    const renderBoard = () => {
        const board = Gameboard.getBoard();
        cells.forEach((cell, index) => {
            cell.textContent = board[index];
        });
    };

    const handleCellClick = (e) => {
        const index = Number(e.target.dataset.index);
        if (GameController.playRound(index)) {
            renderBoard();
        }
    };

    cells.forEach((cell) => cell.addEventListener("click", handleCellClick));
    renderBoard();
})();
