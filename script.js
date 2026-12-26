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
    let players = [];
    let currentPlayerIndex = 0;
    let gameOver = false;

    const winningCombos = [
        [0, 1, 2],
        [3, 4, 5],
        [6, 7, 8],
        [0, 3, 6],
        [1, 4, 7],
        [2, 5, 8],
        [0, 4, 8],
        [2, 4, 6]
    ];

    const startGame = (p1Name, p2Name) => {
        players = [
            Player(p1Name || "Player 1", "X"),
            Player(p2Name || "Player 2", "O")
        ];
        currentPlayerIndex = 0;
        gameOver = false;
        Gameboard.reset();
    };

    const getCurrentPlayer = () => players[currentPlayerIndex];
    const isGameOver = () => gameOver;
    const isGameActive = () => players.length > 0 && !gameOver;

    const checkWinner = (board) => {
        for (const combo of winningCombos) {
            const [a, b, c] = combo;
            if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                return combo;
            }
        }
        return null;
    };

    const checkTie = (board) => board.every((cell) => cell !== "");

    const playRound = (index) => {
        if (!isGameActive()) return { status: "inactive" };

        const currentPlayer = getCurrentPlayer();
        if (!Gameboard.placeMark(index, currentPlayer.marker)) {
            return { status: "invalid" };
        }

        const currentBoard = Gameboard.getBoard();
        const winningCombo = checkWinner(currentBoard);

        if (winningCombo) {
            gameOver = true;
            return { status: "win", winner: currentPlayer, winningCombo };
        }

        if (checkTie(currentBoard)) {
            gameOver = true;
            return { status: "tie" };
        }

        currentPlayerIndex = currentPlayerIndex === 0 ? 1 : 0;
        return { status: "next", nextPlayer: getCurrentPlayer() };
    };

    return { startGame, playRound, getCurrentPlayer, isGameOver, isGameActive };
})();

const DisplayController = (() => {
    const cells = document.querySelectorAll(".cell");
    const statusDisplay = document.querySelector("#status-display");
    const playerForm = document.querySelector("#player-form");
    const p1Input = document.querySelector("#player1-name");
    const p2Input = document.querySelector("#player2-name");

    const updateStatus = (message) => {
        statusDisplay.textContent = message;
    };

    const renderBoard = () => {
        const board = Gameboard.getBoard();
        const active = GameController.isGameActive();

        cells.forEach((cell, index) => {
            cell.textContent = board[index];
            cell.disabled = board[index] !== "" || !active;
        });
    };

    const highlightWinningCells = (combo) => {
        combo.forEach((index) => {
            cells[index].classList.add("winning-cell");
        });
    };

    const clearHighlights = () => {
        cells.forEach((cell) => cell.classList.remove("winning-cell"));
    };

    const handleCellClick = (e) => {
        const index = Number(e.target.dataset.index);
        const result = GameController.playRound(index);

        if (result.status === "invalid" || result.status === "inactive") return;

        renderBoard();

        if (result.status === "win") {
            highlightWinningCells(result.winningCombo);
            updateStatus(`Congratulations ${result.winner.name}! You win!`);
        } else if (result.status === "tie") {
            updateStatus("It's a tie!")
        } else if (result.status === "next") {
            updateStatus(`${result.nextPlayer.name}'s turn (${result.nextPlayer.marker})`);
        }
    };

    const handleStartGame = (e) => {
        e.preventDefault();
        clearHighlights();
        GameController.startGame(p1Input.value.trim(), p2Input.value.trim());
        renderBoard();

        const firstPlayer = GameController.getCurrentPlayer();

        updateStatus(`${firstPlayer.name}'s turn (${firstPlayer.marker})`);
    };

    cells.forEach((cell) => cell.addEventListener("click", handleCellClick));
    playerForm.addEventListener("submit", handleStartGame);

    renderBoard();
})();
