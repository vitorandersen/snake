var assert = require("assert");
var game = require("../src/game.js");

function constantRng(value) {
  return function () {
    return value;
  };
}

function test(name, fn) {
  try {
    fn();
    console.log("PASS", name);
  } catch (error) {
    console.error("FAIL", name);
    console.error(error.stack);
    process.exitCode = 1;
  }
}

test("moves one tile in the queued direction", function () {
  var state = game.createInitialState({
    gridSize: 8,
    snake: [
      { x: 3, y: 3 },
      { x: 2, y: 3 },
      { x: 1, y: 3 }
    ],
    food: { x: 7, y: 7 }
  });

  state = game.stepState(state, constantRng(0));

  assert.deepStrictEqual(state.snake, [
    { x: 4, y: 3 },
    { x: 3, y: 3 },
    { x: 2, y: 3 }
  ]);
  assert.strictEqual(state.score, 0);
});

test("ignores reversing into the snake body", function () {
  var state = game.createInitialState({
    gridSize: 8,
    snake: [
      { x: 3, y: 3 },
      { x: 2, y: 3 },
      { x: 1, y: 3 }
    ],
    food: { x: 7, y: 7 }
  });

  state = game.queueDirection(state, "left");
  state = game.stepState(state, constantRng(0));

  assert.strictEqual(state.direction, "right");
  assert.deepStrictEqual(state.snake[0], { x: 4, y: 3 });
});

test("grows and increments score after eating food", function () {
  var state = game.createInitialState({
    gridSize: 8,
    snake: [
      { x: 3, y: 3 },
      { x: 2, y: 3 },
      { x: 1, y: 3 }
    ],
    food: { x: 4, y: 3 }
  });

  state = game.stepState(state, constantRng(0));

  assert.strictEqual(state.score, 1);
  assert.strictEqual(state.snake.length, 4);
  assert.deepStrictEqual(state.snake[0], { x: 4, y: 3 });
  assert.notDeepStrictEqual(state.food, { x: 4, y: 3 });
});

test("ends the game on wall collision", function () {
  var state = game.createInitialState({
    gridSize: 4,
    snake: [
      { x: 3, y: 1 },
      { x: 2, y: 1 },
      { x: 1, y: 1 }
    ],
    food: { x: 0, y: 0 }
  });

  state = game.stepState(state, constantRng(0));

  assert.strictEqual(state.isGameOver, true);
});

test("ends the game on self collision", function () {
  var state = game.createInitialState({
    gridSize: 8,
    snake: [
      { x: 2, y: 2 },
      { x: 2, y: 3 },
      { x: 1, y: 3 },
      { x: 1, y: 2 }
    ],
    food: { x: 7, y: 7 }
  });

  state = game.queueDirection(state, "down");
  state = game.stepState(state, constantRng(0));

  assert.strictEqual(state.isGameOver, true);
});

test("food placement skips occupied snake cells", function () {
  var food = game.pickFoodPosition(
    3,
    [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
      { x: 0, y: 2 },
      { x: 1, y: 2 }
    ],
    constantRng(0)
  );

  assert.deepStrictEqual(food, { x: 2, y: 2 });
});
