const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
const W = canvas.width, H = canvas.height;
const scoreEl = document.getElementById("score");
const livesEl = document.getElementById("lives");
const startBtn = document.getElementById("start-btn");
const overOverlay = document.getElementById("over-overlay");
const overTitle = document.getElementById("over-title");
const overScore = document.getElementById("over-score");
const overRestart = document.getElementById("over-restart");

const PADDLE_W = 90, PADDLE_H = 12, BALL_R = 7;
const ROWS = 5, COLS = 8, BRICK_W = 52, BRICK_H = 18, BRICK_GAP = 6, BRICK_TOP = 40;
const ROW_COLORS = ["#ff5c7a", "#f5a623", "#2dd4bf", "#8b7fd6", "#4fe4d0"];

let paddle, ball, bricks, score, lives, running, rafId;

function buildBricks(){
  const totalW = COLS * (BRICK_W + BRICK_GAP) - BRICK_GAP;
  const offsetX = (W - totalW) / 2;
  const arr = [];
  for (let r = 0; r < ROWS; r++){
    for (let c = 0; c < COLS; c++){
      arr.push({
        x: offsetX + c*(BRICK_W+BRICK_GAP),
        y: BRICK_TOP + r*(BRICK_H+BRICK_GAP),
        alive: true, color: ROW_COLORS[r % ROW_COLORS.length],
      });
    }
  }
  return arr;
}

function reset(){
  paddle = { x: W/2 - PADDLE_W/2, y: H - 26 };
  ball = { x: W/2, y: H - 40, vx: 3.4, vy: -3.8 };
  bricks = buildBricks();
  score = 0; lives = 3;
  scoreEl.textContent = 0; livesEl.textContent = 3;
  running = false;
  overOverlay.classList.add("hidden");
  draw();
}

function update(){
  if (!running) return;
  ball.x += ball.vx;
  ball.y += ball.vy;

  if (ball.x - BALL_R < 0){ ball.x = BALL_R; ball.vx *= -1; }
  if (ball.x + BALL_R > W){ ball.x = W - BALL_R; ball.vx *= -1; }
  if (ball.y - BALL_R < 0){ ball.y = BALL_R; ball.vy *= -1; }

  // paddle
  if (ball.y + BALL_R > paddle.y && ball.y + BALL_R < paddle.y + PADDLE_H &&
      ball.x > paddle.x && ball.x < paddle.x + PADDLE_W && ball.vy > 0){
    const hitPos = (ball.x - (paddle.x + PADDLE_W/2)) / (PADDLE_W/2);
    ball.vx = hitPos * 5;
    ball.vy = -Math.abs(ball.vy);
    ball.y = paddle.y - BALL_R;
  }

  // bricks
  for (const b of bricks){
    if (!b.alive) continue;
    if (ball.x + BALL_R > b.x && ball.x - BALL_R < b.x + BRICK_W &&
        ball.y + BALL_R > b.y && ball.y - BALL_R < b.y + BRICK_H){
      b.alive = false;
      score += 10;
      scoreEl.textContent = score;
      const overlapX = Math.min(ball.x + BALL_R - b.x, b.x + BRICK_W - (ball.x - BALL_R));
      const overlapY = Math.min(ball.y + BALL_R - b.y, b.y + BRICK_H - (ball.y - BALL_R));
      if (overlapX < overlapY) ball.vx *= -1; else ball.vy *= -1;
      break;
    }
  }

  if (bricks.every(b => !b.alive)){
    running = false;
    overTitle.textContent = "You cleared the board! 🎉";
    overScore.textContent = `Final score: ${score}`;
    overOverlay.classList.remove("hidden");
    return;
  }

  if (ball.y - BALL_R > H){
    lives--;
    livesEl.textContent = lives;
    if (lives <= 0){
      running = false;
      overTitle.textContent = "Game Over";
      overScore.textContent = `Final score: ${score}`;
      overOverlay.classList.remove("hidden");
      return;
    }
    ball.x = W/2; ball.y = H - 40; ball.vx = 3.4; ball.vy = -3.8;
  }
}

function draw(){
  ctx.fillStyle = "#0f0c19";
  ctx.fillRect(0, 0, W, H);

  bricks.forEach(b => {
    if (!b.alive) return;
    ctx.fillStyle = b.color;
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, BRICK_W, BRICK_H, 4);
    ctx.fill();
  });

  ctx.fillStyle = "#f4efe6";
  ctx.beginPath();
  ctx.roundRect(paddle.x, paddle.y, PADDLE_W, PADDLE_H, 6);
  ctx.fill();

  ctx.fillStyle = "#2dd4bf";
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, BALL_R, 0, Math.PI*2);
  ctx.fill();
}

function loop(){
  update();
  draw();
  rafId = requestAnimationFrame(loop);
}

function movePaddle(clientX){
  const rect = canvas.getBoundingClientRect();
  const scale = W / rect.width;
  const x = (clientX - rect.left) * scale;
  paddle.x = Math.max(0, Math.min(W - PADDLE_W, x - PADDLE_W/2));
}

canvas.addEventListener("mousemove", (e) => movePaddle(e.clientX));
canvas.addEventListener("touchmove", (e) => { movePaddle(e.touches[0].clientX); e.preventDefault(); }, {passive:false});

document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") paddle.x = Math.max(0, paddle.x - 26);
  if (e.key === "ArrowRight") paddle.x = Math.min(W - PADDLE_W, paddle.x + 26);
});

function startGame(){
  reset();
  running = true;
  cancelAnimationFrame(rafId);
  loop();
}

startBtn.addEventListener("click", startGame);
overRestart.addEventListener("click", startGame);

reset();
