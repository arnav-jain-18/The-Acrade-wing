const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
const N = 13;
const CELL = canvas.width / N;

const COLORS = ["#ff5c7a", "#2dd4bf", "#f5a623", "#8b7fd6"]; // Red, Green, Yellow, Blue
const NAMES = ["Red", "Green", "Yellow", "Blue"];

const rollBtn = document.getElementById("roll-btn");
const resetBtn = document.getElementById("reset-btn");
const diceValueEl = document.getElementById("dice-value");
const statusLine = document.getElementById("status-line");
const turnHud = document.getElementById("turn-hud");
const winOverlay = document.getElementById("win-overlay");
const winTitle = document.getElementById("win-title");
const winRestart = document.getElementById("win-restart");
const playerSelect = document.getElementById("player-select");

let playerCount = 4;
let players = [];      // {color, name, tokens:[{state,steps}], isHuman}
let current = 0;
let dice = null;
let movable = [];      // indices of tokens on current player that can legally move
let gameOver = false;

// ---- board geometry ----
function buildPath(){
  const cells = [];
  for (let c = 0; c < N; c++) cells.push([0, c]);
  for (let r = 1; r < N; r++) cells.push([r, N - 1]);
  for (let c = N - 2; c >= 0; c--) cells.push([N - 1, c]);
  for (let r = N - 2; r >= 1; r--) cells.push([r, 0]);
  return cells; // 48 cells
}
const PATH = buildPath();
const PATH_LEN = PATH.length; // 48
const START_INDEX = [0, 12, 24, 36];
const CENTER = [6, 6];

function lerp(a, b, t){ return [a[0] + (b[0]-a[0])*t, a[1] + (b[1]-a[1])*t]; }

function homeStretchCells(playerIdx){
  const start = PATH[START_INDEX[playerIdx]];
  const cells = [];
  for (let i = 1; i <= 6; i++) cells.push(lerp(start, CENTER, i/7));
  return cells; // 6 cells, last one close to center
}
const HOME_STRETCH = [0,1,2,3].map(homeStretchCells);

const YARD_ANCHORS = [ [1.6,1.6], [1.6,11.4], [11.4,11.4], [11.4,1.6] ]; // grid coords for yard clusters

function cellToPx([r, c]){
  return [c * CELL + CELL/2, r * CELL + CELL/2];
}

// ---- game state ----
function initGame(){
  players = [];
  for (let i = 0; i < playerCount; i++){
    players.push({
      color: COLORS[i], name: NAMES[i], isHuman: i === 0,
      tokens: [0,1,2,3].map(() => ({ state: "yard", steps: 0 })),
    });
  }
  current = 0;
  dice = null;
  movable = [];
  gameOver = false;
  winOverlay.classList.add("hidden");
  diceValueEl.textContent = "–";
  rollBtn.disabled = false;
  updateHud();
  draw();
  updateStatus(`${players[current].name}'s turn — roll the dice.`);
}

function updateHud(){
  turnHud.innerHTML = players.map((p, i) => {
    const homeCount = p.tokens.filter(t => t.state === "home").length;
    const active = i === current ? "border-bottom:2px solid " + p.color : "";
    return `<div class="stat" style="${active}"><strong style="color:${p.color}">${homeCount}/4</strong><span>${p.name}</span></div>`;
  }).join("");
}

function updateStatus(msg){ statusLine.innerHTML = msg; }

// ---- drawing ----
function draw(){
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // background
  ctx.fillStyle = "#0f0c19";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // track cells
  PATH.forEach((cell, i) => {
    const [x, y] = cellToPx(cell);
    ctx.fillStyle = "#1e1a2e";
    ctx.strokeStyle = "rgba(244,239,230,0.08)";
    ctx.beginPath();
    ctx.roundRect(x - CELL/2 + 1.5, y - CELL/2 + 1.5, CELL - 3, CELL - 3, 5);
    ctx.fill();
    ctx.stroke();
    if (START_INDEX.includes(i)){
      const pIdx = START_INDEX.indexOf(i);
      ctx.fillStyle = COLORS[pIdx] + "33";
      ctx.fill();
    }
  });

  // home stretches
  HOME_STRETCH.forEach((cells, pIdx) => {
    if (pIdx >= playerCount) return;
    cells.forEach(cell => {
      const [x, y] = cellToPx(cell);
      ctx.fillStyle = COLORS[pIdx] + "40";
      ctx.beginPath();
      ctx.arc(x, y, CELL*0.32, 0, Math.PI*2);
      ctx.fill();
    });
  });

  // center home
  const [cx, cy] = cellToPx(CENTER);
  ctx.fillStyle = "#272140";
  ctx.beginPath();
  ctx.arc(cx, cy, CELL*1.1, 0, Math.PI*2);
  ctx.fill();
  ctx.fillStyle = "#f4efe6";
  ctx.font = "bold 12px 'JetBrains Mono', monospace";
  ctx.textAlign = "center";
  ctx.fillText("HOME", cx, cy+4);

  // yards
  YARD_ANCHORS.forEach((anchor, pIdx) => {
    if (pIdx >= playerCount) return;
    const [ax, ay] = cellToPx(anchor);
    ctx.fillStyle = COLORS[pIdx] + "22";
    ctx.beginPath();
    ctx.roundRect(ax - CELL*2, ay - CELL*2, CELL*4, CELL*4, 14);
    ctx.fill();
  });

  // tokens
  players.forEach((p, pIdx) => {
    let yardSlot = 0;
    p.tokens.forEach((t, tIdx) => {
      let px, py;
      if (t.state === "yard"){
        const [ax, ay] = YARD_ANCHORS[pIdx];
        const offsets = [[-0.7,-0.7],[0.7,-0.7],[-0.7,0.7],[0.7,0.7]];
        px = (ax + offsets[yardSlot][0]) * CELL;
        py = (ay + offsets[yardSlot][1]) * CELL;
        yardSlot++;
      } else if (t.state === "home"){
        const [hx, hy] = cellToPx(CENTER);
        const angle = (pIdx * 90 + tIdx * 20) * Math.PI/180;
        px = hx + Math.cos(angle) * CELL*0.5;
        py = hy + Math.sin(angle) * CELL*0.5;
      } else {
        let coord;
        if (t.steps < PATH_LEN){
          coord = PATH[(START_INDEX[pIdx] + t.steps) % PATH_LEN];
        } else {
          coord = HOME_STRETCH[pIdx][t.steps - PATH_LEN - 1];
        }
        [px, py] = cellToPx(coord);
      }
      const isMovable = pIdx === current && movable.includes(tIdx) && !gameOver;
      ctx.beginPath();
      ctx.arc(px, py, CELL*0.28, 0, Math.PI*2);
      ctx.fillStyle = p.color;
      ctx.fill();
      ctx.lineWidth = isMovable ? 3 : 1.5;
      ctx.strokeStyle = isMovable ? "#f4efe6" : "#00000055";
      ctx.stroke();
      t._px = px; t._py = py; t._r = CELL*0.32;
    });
  });
}

// ---- rules / movement ----
function legalMoves(playerIdx, rollVal){
  const p = players[playerIdx];
  const moves = [];
  p.tokens.forEach((t, tIdx) => {
    if (t.state === "yard" && rollVal === 6) moves.push(tIdx);
    else if (t.state === "active"){
      const newSteps = t.steps + rollVal;
      if (newSteps <= PATH_LEN + 6) moves.push(tIdx); // PATH_LEN+6 = exact finish
    }
  });
  return moves;
}

function moveToken(playerIdx, tokenIdx, rollVal){
  const p = players[playerIdx];
  const t = p.tokens[tokenIdx];
  if (t.state === "yard"){
    t.state = "active";
    t.steps = 0;
  } else {
    t.steps += rollVal;
    if (t.steps === PATH_LEN + 6){
      t.state = "home";
    }
  }

  // capture check (only if on shared ring, not on a start/safe square, not in home stretch)
  if (t.state === "active" && t.steps < PATH_LEN){
    const globalIdx = (START_INDEX[playerIdx] + t.steps) % PATH_LEN;
    const isSafe = START_INDEX.includes(globalIdx);
    if (!isSafe){
      players.forEach((op, opIdx) => {
        if (opIdx === playerIdx) return;
        op.tokens.forEach(ot => {
          if (ot.state === "active" && ot.steps < PATH_LEN){
            const otGlobal = (START_INDEX[opIdx] + ot.steps) % PATH_LEN;
            if (otGlobal === globalIdx){
              ot.state = "yard"; ot.steps = 0;
              updateStatus(`${p.name} sends ${op.name}'s token back to the yard!`);
            }
          }
        });
      });
    }
  }

  updateHud();
  draw();

  if (p.tokens.every(tk => tk.state === "home")){
    finishGame(p);
    return;
  }

  if (rollVal === 6){
    updateStatus(`${p.name} rolled a six — roll again!`);
    movable = [];
    rollBtn.disabled = false;
    if (!p.isHuman) setTimeout(cpuTurn, 600);
  } else {
    nextTurn();
  }
}

function nextTurn(){
  current = (current + 1) % playerCount;
  dice = null;
  movable = [];
  diceValueEl.textContent = "–";
  updateHud();
  draw();
  const p = players[current];
  updateStatus(`${p.name}'s turn — roll the dice.`);
  rollBtn.disabled = false;
  if (!p.isHuman) setTimeout(cpuTurn, 700);
}

function finishGame(winner){
  gameOver = true;
  rollBtn.disabled = true;
  winTitle.textContent = `${winner.name} wins the race! 🏆`;
  winTitle.style.color = winner.color;
  winOverlay.classList.remove("hidden");
}

function rollDice(){
  if (gameOver) return;
  dice = 1 + Math.floor(Math.random() * 6);
  diceValueEl.textContent = dice;
  rollBtn.disabled = true;
  const p = players[current];
  const moves = legalMoves(current, dice);
  if (moves.length === 0){
    updateStatus(`${p.name} rolled ${dice} — no legal moves.`);
    setTimeout(nextTurn, 700);
    return;
  }
  if (!p.isHuman){
    setTimeout(() => {
      const choice = pickCpuMove(current, moves, dice);
      moveToken(current, choice, dice);
    }, 500);
    return;
  }
  movable = moves;
  draw();
  updateStatus(`${p.name} rolled ${dice} — click a highlighted token to move it.`);
}

function pickCpuMove(playerIdx, moves, rollVal){
  const p = players[playerIdx];
  // prefer bringing token out of yard, then a move that captures, then furthest token
  const yardMove = moves.find(i => p.tokens[i].state === "yard");
  if (rollVal === 6 && yardMove !== undefined) return yardMove;
  // check capture opportunities
  for (const idx of moves){
    const t = p.tokens[idx];
    if (t.state !== "active") continue;
    const newSteps = t.steps + rollVal;
    if (newSteps < PATH_LEN){
      const globalIdx = (START_INDEX[playerIdx] + newSteps) % PATH_LEN;
      const captures = players.some((op, opIdx) => opIdx !== playerIdx &&
        op.tokens.some(ot => ot.state === "active" && ot.steps < PATH_LEN &&
          (START_INDEX[opIdx] + ot.steps) % PATH_LEN === globalIdx));
      if (captures) return idx;
    }
  }
  // else move furthest-along active token
  const activeMoves = moves.filter(i => p.tokens[i].state === "active");
  if (activeMoves.length){
    return activeMoves.reduce((best, i) => p.tokens[i].steps > p.tokens[best].steps ? i : best, activeMoves[0]);
  }
  return moves[0];
}

function cpuTurn(){
  if (gameOver) return;
  rollDice();
}

// ---- input ----
canvas.addEventListener("click", (e) => {
  if (gameOver || movable.length === 0) return;
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const x = (e.clientX - rect.left) * scaleX;
  const y = (e.clientY - rect.top) * scaleY;
  const p = players[current];
  for (const tIdx of movable){
    const t = p.tokens[tIdx];
    if (t._px === undefined) continue;
    const dx = x - t._px, dy = y - t._py;
    if (Math.sqrt(dx*dx + dy*dy) <= t._r + 4){
      moveToken(current, tIdx, dice);
      return;
    }
  }
});

rollBtn.addEventListener("click", rollDice);
resetBtn.addEventListener("click", initGame);
winRestart.addEventListener("click", initGame);

playerSelect.querySelectorAll("button[data-count]").forEach(btn => {
  btn.addEventListener("click", () => {
    playerCount = parseInt(btn.dataset.count, 10);
    playerSelect.querySelectorAll("button[data-count]").forEach(b => b.dataset.active = "false");
    btn.dataset.active = "true";
    initGame();
  });
});

initGame();
