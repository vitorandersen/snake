(function () {
  var boardElement = document.getElementById("board");
  var scoreElement = document.getElementById("score");
  var statusElement = document.getElementById("status");
  var pauseButton = document.getElementById("pause-button");
  var restartButton = document.getElementById("restart-button");
  var controlButtons = document.querySelectorAll("[data-direction]");
  var tickMs = 140;
  var state = window.SnakeGame.createInitialState();
  var intervalId = null;

  function getStatusText() {
    if (state.hasWon) {
      return "You filled the board. Restart to play again.";
    }

    if (state.isGameOver) {
      return "Game over. Restart to try again.";
    }

    if (state.isPaused) {
      return "Paused.";
    }

    return "Use arrow keys or WASD to move.";
  }

  function renderBoard() {
    var fragment = document.createDocumentFragment();
    var snakeMap = {};
    var x;
    var y;
    var cell;
    var key;

    state.snake.forEach(function (segment) {
      snakeMap[segment.x + "," + segment.y] = true;
    });

    boardElement.innerHTML = "";

    for (y = 0; y < state.gridSize; y += 1) {
      for (x = 0; x < state.gridSize; x += 1) {
        cell = document.createElement("div");
        cell.className = "cell";
        key = x + "," + y;

        if (snakeMap[key]) {
          cell.className += " cell--snake";
        } else if (state.food && state.food.x === x && state.food.y === y) {
          cell.className += " cell--food";
        }

        fragment.appendChild(cell);
      }
    }

    boardElement.appendChild(fragment);
  }

  function render() {
    scoreElement.textContent = String(state.score);
    statusElement.textContent = getStatusText();
    pauseButton.textContent = state.isPaused ? "Resume" : "Pause";
    renderBoard();
  }

  function tick() {
    state = window.SnakeGame.stepState(state);
    render();
  }

  function startLoop() {
    if (intervalId !== null) {
      clearInterval(intervalId);
    }

    intervalId = setInterval(tick, tickMs);
  }

  function updateDirection(direction) {
    state = window.SnakeGame.queueDirection(state, direction);
    render();
  }

  function restart() {
    state = window.SnakeGame.restartState(state);
    render();
    boardElement.focus();
  }

  function togglePause() {
    state = window.SnakeGame.togglePause(state);
    render();
    boardElement.focus();
  }

  function handleKeydown(event) {
    var key = event.key.toLowerCase();
    var directionMap = {
      arrowup: "up",
      w: "up",
      arrowdown: "down",
      s: "down",
      arrowleft: "left",
      a: "left",
      arrowright: "right",
      d: "right"
    };

    if (key === " ") {
      event.preventDefault();
      togglePause();
      return;
    }

    if (directionMap[key]) {
      event.preventDefault();
      updateDirection(directionMap[key]);
    }
  }

  document.addEventListener("keydown", handleKeydown);

  pauseButton.addEventListener("click", togglePause);
  restartButton.addEventListener("click", restart);

  controlButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      updateDirection(button.getAttribute("data-direction"));
      boardElement.focus();
    });
  });

  render();
  startLoop();
  boardElement.focus();
})();
