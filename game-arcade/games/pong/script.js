const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
const W = canvas.width, H = canvas.height;
const scoreYouEl = document.getElementById("score-you");
const scoreCpuEl = document.getElementById("score-cpu");
const startBtn = document.getElementById("start-btn");
const overOverlay = document.getElementById("over-overlay");
const overTitle = document.getElementById("over-title");
const overScore = document.getElementById("over-score");
const overRestart = document.getElementById("over-restart");

const PADDLE_W = 12, PADDLE_H = 70, BALL_R = 7;
const WIN_SCORE = 7;

let you, cpu, ball, scoreYou, scoreCpu, running, rafId;

function reset(){
  you = { x: 16, y: H/2 - PADDLE_H/2 };
  cpu = { x: W - 16 - PADDLE_W, y: H/2 - PADDLE_H/2 };
  ball = { x: W/2, y: H/2, vx: 4.2 * (Math.random() > 0.5 ? 1 : -1), vy: (Math.random()*4 - 2) };
  scoreYou = 0; scoreCpu = 0;
  scoreYouEl.textContent = 0; scoreCpuEl.textContent = 0;
  running = false;
  overOverlay.classList.add("hidden");
  draw();
}

function serve(direction){
  ball = { x: W/2, y: H/2, vx: 4.2 * direction, vy: (Math.random()*4 - 2) };
}

function update(){
  if (!running) return;
  ball.x += ball.vx;
  ball.y += ball.vy;

  if (ball.y - BALL_R < 0){ ball.y = BALL_R; ball.vy *= -1; }
  if (ball.y + BALL_R > H){ ball.y = H - BALL_R; ball.vy *= -1; }

  // paddle collisions
  if (ball.x - BALL_R < you.x + PADDLE_W && ball.x - BALL_R > you.x &&
      ball.y > you.y && ball.y < you.y + PADDLE_H && ball.vx < 0){
    ball.vx *= -1.06;
    ball.vy += (ball.y - (you.y + PADDLE_H/2)) * 0.12;
    ball.x = you.x + PADDLE_W + BALL_R;
  }
  if (ball.x + BALL_R > cpu.x && ball.x + BALL_R < cpu.x + PADDLE_W &&
      ball.y > cpu.y && ball.y < cpu.y + PADDLE_H && ball.vx > 0){
    ball.vx *= -1.06;
    ball.vy += (ball.y - (cpu.y + PADDLE_H/2)) * 0.12;
    ball.x = cpu.x - BALL_R;
  }

  // cap speed
  const maxSpeed = 11;
  ball.vx = Math.max(-maxSpeed, Math.min(maxSpeed, ball.vx));
  ball.vy = Math.max(-maxSpeed, Math.min(maxSpeed, ball.vy));

  // score
  if (ball.x < -20){
    scoreCpu++; scoreCpuEl.textContent = scoreCpu;
    checkWin() || serve(1);
  } else if (ball.x > W + 20){
    scoreYou++; scoreYouEl.textContent = scoreYou;
    checkWin() || serve(-1);
  }

  // cpu AI: track ball with capped speed + slight imperfection
  const cpuCenter = cpu.y + PADDLE_H/2;
  const targetY = ball.y + (Math.random()*20 - 10);
  const cpuSpeed = 4.6;
  if (cpuCenter < targetY - 6) cpu.y += cpuSpeed;
  else if (cpuCenter > targetY + 6) cpu.y -= cpuSpeed;
  cpu.y = Math.max(0, Math.min(H - PADDLE_H, cpu.y));
}

function checkWin(){
  if (scoreYou >= WIN_SCORE || scoreCpu >= WIN_SCORE){
    running = false;
    const youWin = scoreYou > scoreCpu;
    overTitle.textContent = youWin ? "You win! 🏆" : "CPU wins";
    overScore.textContent = `${scoreYou} — ${scoreCpu}`;
    overOverlay.classList.remove("hidden");
    return true;
  }
  return false;
}

function draw(){
  ctx.fillStyle = "#0f0c19";
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = "rgba(244,239,230,0.15)";
  ctx.setLineDash([8, 10]);
  ctx.beginPath();
  ctx.moveTo(W/2, 0); ctx.lineTo(W/2, H);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = "#2dd4bf";
  ctx.fillRect(you.x, you.y, PADDLE_W, PADDLE_H);
  ctx.fillStyle = "#ff5c7a";
  ctx.fillRect(cpu.x, cpu.y, PADDLE_W, PADDLE_H);

  ctx.fillStyle = "#f5a623";
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, BALL_R, 0, Math.PI*2);
  ctx.fill();
}

function loop(){
  update();
  draw();
  rafId = requestAnimationFrame(loop);
}

function movePaddle(clientY){
  const rect = canvas.getBoundingClientRect();
  const scale = H / rect.height;
  const y = (clientY - rect.top) * scale;
  you.y = Math.max(0, Math.min(H - PADDLE_H, y - PADDLE_H/2));
}

canvas.addEventListener("mousemove", (e) => movePaddle(e.clientY));
canvas.addEventListener("touchmove", (e) => { movePaddle(e.touches[0].clientY); e.preventDefault(); }, {passive:false});

document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowUp") you.y = Math.max(0, you.y - 24);
  if (e.key === "ArrowDown") you.y = Math.min(H - PADDLE_H, you.y + 24);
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
