(function (globalScope) {
  var DIRECTIONS = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 }
  };

  function createInitialSnake(gridSize) {
    var start = Math.floor(gridSize / 2);
    return [
      { x: start, y: start },
      { x: start - 1, y: start },
      { x: start - 2, y: start }
    ];
  }

  function toKey(position) {
    return position.x + "," + position.y;
  }

  function isSamePosition(a, b) {
    return a.x === b.x && a.y === b.y;
  }

  function isOppositeDirection(current, next) {
    return (
      DIRECTIONS[current].x + DIRECTIONS[next].x === 0 &&
      DIRECTIONS[current].y + DIRECTIONS[next].y === 0
    );
  }

  function pickFoodPosition(gridSize, snake, rng) {
    var occupied = {};
    var options = [];
    var row;
    var col;
    var index;

    for (index = 0; index < snake.length; index += 1) {
      occupied[toKey(snake[index])] = true;
    }

    for (row = 0; row < gridSize; row += 1) {
      for (col = 0; col < gridSize; col += 1) {
        if (!occupied[col + "," + row]) {
          options.push({ x: col, y: row });
        }
      }
    }

    if (options.length === 0) {
      return null;
    }

    return options[Math.floor(rng() * options.length)];
  }

  function createInitialState(options) {
    var settings = options || {};
    var gridSize = settings.gridSize || 16;
    var rng = settings.rng || Math.random;
    var snake = settings.snake || createInitialSnake(gridSize);

    return {
      gridSize: gridSize,
      snake: snake.slice(),
      direction: "right",
      queuedDirection: "right",
      food: settings.food || pickFoodPosition(gridSize, snake, rng),
      score: 0,
      isPaused: false,
      isGameOver: false,
      hasWon: false
    };
  }

  function queueDirection(state, nextDirection) {
    if (!DIRECTIONS[nextDirection] || state.isGameOver) {
      return state;
    }

    if (state.snake.length > 1 && isOppositeDirection(state.direction, nextDirection)) {
      return state;
    }

    return Object.assign({}, state, {
      queuedDirection: nextDirection
    });
  }

  function togglePause(state) {
    if (state.isGameOver || state.hasWon) {
      return state;
    }

    return Object.assign({}, state, {
      isPaused: !state.isPaused
    });
  }

  function stepState(state, rng) {
    var random = rng || Math.random;
    var direction;
    var vector;
    var head;
    var nextHead;
    var nextSnake;
    var ateFood;
    var nextFood;
    var index;
    var collisionTarget;

    if (state.isGameOver || state.hasWon || state.isPaused) {
      return state;
    }

    direction = state.queuedDirection;
    vector = DIRECTIONS[direction];
    head = state.snake[0];
    nextHead = { x: head.x + vector.x, y: head.y + vector.y };

    if (
      nextHead.x < 0 ||
      nextHead.y < 0 ||
      nextHead.x >= state.gridSize ||
      nextHead.y >= state.gridSize
    ) {
      return Object.assign({}, state, {
        direction: direction,
        isGameOver: true
      });
    }

    ateFood = state.food && isSamePosition(nextHead, state.food);
    collisionTarget = ateFood ? state.snake : state.snake.slice(0, state.snake.length - 1);

    for (index = 0; index < collisionTarget.length; index += 1) {
      if (isSamePosition(nextHead, collisionTarget[index])) {
        return Object.assign({}, state, {
          direction: direction,
          isGameOver: true
        });
      }
    }

    nextSnake = [nextHead].concat(state.snake);

    if (!ateFood) {
      nextSnake.pop();
    }

    nextFood = state.food;
    if (ateFood) {
      nextFood = pickFoodPosition(state.gridSize, nextSnake, random);
    }

    return {
      gridSize: state.gridSize,
      snake: nextSnake,
      direction: direction,
      queuedDirection: direction,
      food: nextFood,
      score: state.score + (ateFood ? 1 : 0),
      isPaused: false,
      isGameOver: nextFood === null,
      hasWon: nextFood === null
    };
  }

  function restartState(state, rng) {
    return createInitialState({
      gridSize: state.gridSize,
      rng: rng
    });
  }

  var api = {
    DIRECTIONS: DIRECTIONS,
    createInitialState: createInitialState,
    queueDirection: queueDirection,
    stepState: stepState,
    togglePause: togglePause,
    restartState: restartState,
    pickFoodPosition: pickFoodPosition,
    isSamePosition: isSamePosition
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    globalScope.SnakeGame = api;
  }
})(this);
