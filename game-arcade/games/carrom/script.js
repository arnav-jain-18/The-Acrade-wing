const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
const W = canvas.width, H = canvas.height;
const statusLine = document.getElementById("status-line");
const resetBtn = document.getElementById("reset-btn");
const scoreWEl = document.getElementById("score-w");
const scoreBEl = document.getElementById("score-b");

const PAD = 26;               // board border thickness
const POCKET_R = 22;
const COIN_R = 12;
const STRIKER_R = 14;
const FRICTION = 0.985;
const MIN_SPEED = 0.05;
const MAX_PULL = 110;
const MAX_SPEED = 16;

const CORNERS = [
  [PAD, PAD], [W - PAD, PAD], [PAD, H - PAD], [W - PAD, H - PAD]
];

let objects = [];
let striker = null;
let currentPlayer = "W"; // W or B
let scores = { W: 0, B: 0 };
let aiming = false;
let dragStart = null;
let dragCurrent = null;
let animating = false;
let potThisTurn = false;
let gameOver = false;

function makeCoin(x, y, color){
  return { x, y, vx: 0, vy: 0, r: COIN_R, color, pocketed: false, kind: color === "Q" ? "queen" : color };
}

function resetStriker(){
  striker = { x: W/2, y: H - PAD - 30, vx: 0, vy: 0, r: STRIKER_R, color: "striker", pocketed: false, kind: "striker" };
}

function setupBoard(){
  objects = [];
  const cx = W/2, cy = H/2;
  const ringR = 40;
  for (let i = 0; i < 12; i++){
    const angle = (i / 12) * Math.PI * 2;
    const color = i % 2 === 0 ? "W" : "B";
    objects.push(makeCoin(cx + Math.cos(angle)*ringR, cy + Math.sin(angle)*ringR, color));
  }
  objects.push(makeCoin(cx, cy, "Q"));
  resetStriker();
  currentPlayer = "W";
  scores = { W: 0, B: 0 };
  gameOver = false;
  scoreWEl.textContent = 0;
  scoreBEl.textContent = 0;
  statusLine.innerHTML = `<strong>White's turn.</strong> Click and drag from the striker, pull back, then release to shoot.`;
  draw();
}

function allObjects(){ return striker ? [...objects, striker] : [...objects]; }

function draw(){
  ctx.clearRect(0, 0, W, H);
  // board felt
  ctx.fillStyle = "#3c2a1e";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#5a4130";
  ctx.fillRect(PAD, PAD, W - PAD*2, H - PAD*2);
  // diagonal guide lines (cosmetic)
  ctx.strokeStyle = "rgba(244,239,230,0.15)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(PAD, PAD); ctx.lineTo(W-PAD, H-PAD);
  ctx.moveTo(W-PAD, PAD); ctx.lineTo(PAD, H-PAD);
  ctx.stroke();
  ctx.strokeStyle = "rgba(244,239,230,0.25)";
  ctx.beginPath();
  ctx.arc(W/2, H/2, 60, 0, Math.PI*2);
  ctx.stroke();

  // pockets
  CORNERS.forEach(([x,y]) => {
    ctx.beginPath();
    ctx.arc(x, y, POCKET_R, 0, Math.PI*2);
    ctx.fillStyle = "#0f0c19";
    ctx.fill();
  });

  // coins
  objects.forEach(o => {
    if (o.pocketed) return;
    ctx.beginPath();
    ctx.arc(o.x, o.y, o.r, 0, Math.PI*2);
    ctx.fillStyle = o.color === "W" ? "#f4efe6" : o.color === "B" ? "#221b2c" : "#ff5c7a";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "rgba(0,0,0,0.4)";
    ctx.stroke();
  });

  // striker
  if (striker && !striker.pocketed){
    ctx.beginPath();
    ctx.arc(striker.x, striker.y, striker.r, 0, Math.PI*2);
    ctx.fillStyle = "#f5a623";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#0f0c19";
    ctx.stroke();
  }

  // aim line
  if (aiming && dragStart && dragCurrent && striker){
    const dx = dragStart.x - dragCurrent.x;
    const dy = dragStart.y - dragCurrent.y;
    const dist = Math.min(Math.hypot(dx, dy), MAX_PULL);
    const angle = Math.atan2(dy, dx);
    const ex = striker.x + Math.cos(angle) * (dist * 1.6 + 20);
    const ey = striker.y + Math.sin(angle) * (dist * 1.6 + 20);
    ctx.strokeStyle = "#2dd4bf";
    ctx.lineWidth = 2;
    ctx.setLineDash([6,5]);
    ctx.beginPath();
    ctx.moveTo(striker.x, striker.y);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function physicsStep(){
  let moving = false;
  const items = allObjects();

  items.forEach(o => {
    if (o.pocketed) return;
    o.x += o.vx; o.y += o.vy;
    o.vx *= FRICTION; o.vy *= FRICTION;
    if (Math.abs(o.vx) < MIN_SPEED) o.vx = 0;
    if (Math.abs(o.vy) < MIN_SPEED) o.vy = 0;
    if (o.vx !== 0 || o.vy !== 0) moving = true;

    // wall collision
    if (o.x - o.r < PAD){ o.x = PAD + o.r; o.vx *= -0.75; }
    if (o.x + o.r > W - PAD){ o.x = W - PAD - o.r; o.vx *= -0.75; }
    if (o.y - o.r < PAD){ o.y = PAD + o.r; o.vy *= -0.75; }
    if (o.y + o.r > H - PAD){ o.y = H - PAD - o.r; o.vy *= -0.75; }

    // pocket check
    CORNERS.forEach(([cx, cy]) => {
      const d = Math.hypot(o.x - cx, o.y - cy);
      if (d < POCKET_R * 0.75){
        o.pocketed = true;
        o.vx = 0; o.vy = 0;
        handlePocket(o);
      }
    });
  });

  // coin-coin collisions (pairwise, elastic, equal mass)
  for (let i = 0; i < items.length; i++){
    for (let j = i+1; j < items.length; j++){
      const a = items[i], b = items[j];
      if (a.pocketed || b.pocketed) continue;
      const dx = b.x - a.x, dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      const minDist = a.r + b.r;
      if (dist > 0 && dist < minDist){
        const nx = dx/dist, ny = dy/dist;
        const overlap = (minDist - dist) / 2;
        a.x -= nx*overlap; a.y -= ny*overlap;
        b.x += nx*overlap; b.y += ny*overlap;

        const relVx = b.vx - a.vx, relVy = b.vy - a.vy;
        const speed = relVx*nx + relVy*ny;
        if (speed < 0){
          a.vx += speed*nx; a.vy += speed*ny;
          b.vx -= speed*nx; b.vy -= speed*ny;
        }
      }
    }
  }

  return moving;
}

function handlePocket(o){
  if (o.kind === "striker"){
    statusLine.innerHTML = `<strong>Foul!</strong> Striker was pocketed — it returns to the baseline.`;
    potThisTurn = false; // foul cancels the "go again" bonus
    return;
  }
  potThisTurn = true;
  if (o.kind === "queen"){
    scores[currentPlayer] += 3;
  } else if (o.kind === currentPlayer){
    scores[currentPlayer] += 1;
  }
  scoreWEl.textContent = scores.W;
  scoreBEl.textContent = scores.B;

  const remaining = objects.filter(c => !c.pocketed && c.kind === currentPlayer).length;
  if (remaining === 0){
    gameOver = true;
    statusLine.innerHTML = `<strong style="color:${currentPlayer==='W'?'#f4efe6':'#c9b8ff'}">${currentPlayer === "W" ? "White" : "Black"} wins!</strong> All coins pocketed. Start a new game to play again.`;
  }
}

function animate(){
  const moving = physicsStep();
  draw();
  if (moving){
    animating = true;
    requestAnimationFrame(animate);
  } else {
    animating = false;
    finishTurn();
  }
}

function finishTurn(){
  if (gameOver) return;
  if (striker.pocketed){ resetStriker(); }
  if (!potThisTurn){
    currentPlayer = currentPlayer === "W" ? "B" : "W";
  }
  potThisTurn = false;
  const label = currentPlayer === "W" ? "White" : "Black";
  statusLine.innerHTML = `<strong>${label}'s turn.</strong> Click and drag from the striker, pull back, then release to shoot.`;
  draw();
}

function pointerPos(e){
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;
  return { x: (clientX - rect.left) * scaleX, y: (clientY - rect.top) * scaleY };
}

canvas.addEventListener("pointerdown", (e) => {
  if (animating || gameOver || !striker || striker.pocketed) return;
  const pos = pointerPos(e);
  if (Math.hypot(pos.x - striker.x, pos.y - striker.y) < 60){
    aiming = true;
    dragStart = { x: striker.x, y: striker.y };
    dragCurrent = pos;
  }
});

canvas.addEventListener("pointermove", (e) => {
  if (!aiming) return;
  dragCurrent = pointerPos(e);
  draw();
});

canvas.addEventListener("pointerup", (e) => {
  if (!aiming) return;
  aiming = false;
  const pos = pointerPos(e);
  const dx = dragStart.x - pos.x;
  const dy = dragStart.y - pos.y;
  const dist = Math.min(Math.hypot(dx, dy), MAX_PULL);
  if (dist < 8){ draw(); return; }
  const angle = Math.atan2(dy, dx);
  const power = (dist / MAX_PULL) * MAX_SPEED;
  striker.vx = Math.cos(angle) * power;
  striker.vy = Math.sin(angle) * power;
  potThisTurn = false;
  animate();
});

resetBtn.addEventListener("click", setupBoard);

setupBoard();
