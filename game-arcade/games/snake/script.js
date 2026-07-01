const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
const GRID = 20;
const CELLS = canvas.width / GRID;
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");
const startBtn = document.getElementById("start-btn");
const overOverlay = document.getElementById("over-overlay");
const overScore = document.getElementById("over-score");
const overRestart = document.getElementById("over-restart");

let snake, dir, nextDir, food, score, best, loopId, running;

best = parseInt(localStorage?.getItem?.("snake-best") || "0", 10) || 0;
bestEl.textContent = best;

function reset(){
  snake = [{x: 8, y: 10}, {x: 7, y: 10}, {x: 6, y: 10}];
  dir = { x: 1, y: 0 };
  nextDir = { x: 1, y: 0 };
  score = 0;
  scoreEl.textContent = 0;
  placeFood();
  running = true;
  overOverlay.classList.add("hidden");
  draw();
}

function placeFood(){
  let pos;
  do {
    pos = { x: Math.floor(Math.random()*CELLS), y: Math.floor(Math.random()*CELLS) };
  } while (snake.some(s => s.x === pos.x && s.y === pos.y));
  food = pos;
}

function tick(){
  if (!running) return;
  dir = nextDir;
  const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

  if (head.x < 0 || head.y < 0 || head.x >= CELLS || head.y >= CELLS || snake.some(s => s.x === head.x && s.y === head.y)){
    return gameOver();
  }

  snake.unshift(head);
  if (head.x === food.x && head.y === food.y){
    score += 10;
    scoreEl.textContent = score;
    placeFood();
  } else {
    snake.pop();
  }
  draw();
}

function draw(){
  ctx.fillStyle = "#0f0c19";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#ff5c7a";
  ctx.beginPath();
  ctx.roundRect(food.x*GRID+2, food.y*GRID+2, GRID-4, GRID-4, 5);
  ctx.fill();

  snake.forEach((s, i) => {
    ctx.fillStyle = i === 0 ? "#2dd4bf" : "#f5a623";
    ctx.beginPath();
    ctx.roundRect(s.x*GRID+1, s.y*GRID+1, GRID-2, GRID-2, 4);
    ctx.fill();
  });
}

function gameOver(){
  running = false;
  clearInterval(loopId);
  if (score > best){
    best = score;
    bestEl.textContent = best;
    try{ localStorage.setItem("snake-best", best); } catch(e){}
  }
  overScore.textContent = `Score: ${score}`;
  overOverlay.classList.remove("hidden");
}

function startGame(){
  clearInterval(loopId);
  reset();
  loopId = setInterval(tick, 110);
}

const KEYS = {
  ArrowUp: {x:0,y:-1}, ArrowDown:{x:0,y:1}, ArrowLeft:{x:-1,y:0}, ArrowRight:{x:1,y:0},
  w:{x:0,y:-1}, s:{x:0,y:1}, a:{x:-1,y:0}, d:{x:1,y:0},
};

document.addEventListener("keydown", (e) => {
  const k = KEYS[e.key];
  if (!k) return;
  e.preventDefault();
  if (k.x === -dir.x && k.y === -dir.y) return; // no reverse
  nextDir = k;
});

let touchStart = null;
canvas.addEventListener("touchstart", (e) => { touchStart = e.touches[0]; }, {passive:true});
canvas.addEventListener("touchend", (e) => {
  if (!touchStart) return;
  const dx = e.changedTouches[0].clientX - touchStart.clientX;
  const dy = e.changedTouches[0].clientY - touchStart.clientY;
  if (Math.abs(dx) > Math.abs(dy)){
    nextDir = dx > 0 ? {x:1,y:0} : {x:-1,y:0};
  } else {
    nextDir = dy > 0 ? {x:0,y:1} : {x:0,y:-1};
  }
  touchStart = null;
});

startBtn.addEventListener("click", startGame);
overRestart.addEventListener("click", startGame);

reset();
