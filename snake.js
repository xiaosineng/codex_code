const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const restartBtn = document.getElementById('restart');

const gridSize = 20;
const tileCount = canvas.width / gridSize;

let snake;
let direction;
let pendingDirection;
let food;
let score;
let bestScore = Number(localStorage.getItem('snake_best') || 0);
let gameOver;
let paused;
let speed;
let loopId;

bestEl.textContent = bestScore;

function init() {
  snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 }
  ];
  direction = { x: 1, y: 0 };
  pendingDirection = direction;
  score = 0;
  speed = 140;
  gameOver = false;
  paused = false;
  scoreEl.textContent = score;
  food = spawnFood();

  if (loopId) {
    clearInterval(loopId);
  }
  loopId = setInterval(tick, speed);
  draw();
}

function spawnFood() {
  let point;
  do {
    point = {
      x: Math.floor(Math.random() * tileCount),
      y: Math.floor(Math.random() * tileCount)
    };
  } while (snake.some((part) => part.x === point.x && part.y === point.y));
  return point;
}

function tick() {
  if (gameOver || paused) {
    draw();
    return;
  }

  direction = pendingDirection;

  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y
  };

  const hitWall = head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount;
  const hitSelf = snake.some((part) => part.x === head.x && part.y === head.y);

  if (hitWall || hitSelf) {
    gameOver = true;
    draw();
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 1;
    scoreEl.textContent = score;
    food = spawnFood();
    if (score > bestScore) {
      bestScore = score;
      bestEl.textContent = bestScore;
      localStorage.setItem('snake_best', String(bestScore));
    }
    if (speed > 70) {
      speed -= 4;
      clearInterval(loopId);
      loopId = setInterval(tick, speed);
    }
  } else {
    snake.pop();
  }

  draw();
}

function draw() {
  ctx.fillStyle = '#0b0f14';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let x = 0; x < tileCount; x += 1) {
    for (let y = 0; y < tileCount; y += 1) {
      if ((x + y) % 2 === 0) {
        ctx.fillStyle = '#101721';
        ctx.fillRect(x * gridSize, y * gridSize, gridSize, gridSize);
      }
    }
  }

  ctx.fillStyle = '#f94144';
  ctx.fillRect(food.x * gridSize, food.y * gridSize, gridSize, gridSize);

  snake.forEach((part, index) => {
    ctx.fillStyle = index === 0 ? '#2ecc71' : '#27ae60';
    ctx.fillRect(part.x * gridSize + 1, part.y * gridSize + 1, gridSize - 2, gridSize - 2);
  });

  if (paused || gameOver) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 32px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(gameOver ? '游戏结束' : '已暂停', canvas.width / 2, canvas.height / 2);
    ctx.font = '18px sans-serif';
    if (gameOver) {
      ctx.fillText('按回车键重开', canvas.width / 2, canvas.height / 2 + 30);
    }
  }
}

function setDirection(next) {
  if (gameOver || paused) {
    return;
  }
  if (next.x === -direction.x && next.y === -direction.y) {
    return;
  }
  pendingDirection = next;
}

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();

  if (key === 'arrowup' || key === 'w') setDirection({ x: 0, y: -1 });
  if (key === 'arrowdown' || key === 's') setDirection({ x: 0, y: 1 });
  if (key === 'arrowleft' || key === 'a') setDirection({ x: -1, y: 0 });
  if (key === 'arrowright' || key === 'd') setDirection({ x: 1, y: 0 });

  if (key === ' ' || key === 'spacebar') {
    if (!gameOver) {
      paused = !paused;
      draw();
    }
  }

  if (key === 'enter') {
    init();
  }
});

restartBtn.addEventListener('click', init);

init();
