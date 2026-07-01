const boardEl = document.getElementById("board");
const rollBtn = document.getElementById("roll-btn");
const resetBtn = document.getElementById("reset-btn");
const diceValueEl = document.getElementById("dice-value");
const statusLine = document.getElementById("status-line");
const turnHud = document.getElementById("turn-hud");
const winOverlay = document.getElementById("win-overlay");
const winTitle = document.getElementById("win-title");
const winRestart = document.getElementById("win-restart");
const playerSelect = document.getElementById("player-select");

const COLORS = ["#ff5c7a", "#2dd4bf", "#f5a623", "#8b7fd6"];
const NAMES = ["Red", "Green", "Yellow", "Blue"];

const LADDERS = { 4:14, 9:31, 20:38, 28:84, 40:59, 51:67, 63:81, 71:91 };
const SNAKES  = { 17:7, 54:34, 62:19, 64:60, 87:24, 93:73, 95:75, 99:78 };

let playerCount = 4;
let players = [];
let current = 0;
let gameOver = false;
let rolling = false;

function cellNumber(row, col){
  // row 0 = bottom row (numbers 1-10), boustrophedon
  const fromBottom = 9 - row;
  const leftToRight = fromBottom % 2 === 0;
  const base = fromBottom * 10;
  return leftToRight ? base + col + 1 : base + (10 - col);
}

function buildBoard(){
  boardEl.innerHTML = "";
  for (let row = 0; row < 10; row++){
    for (let col = 0; col < 10; col++){
      const num = cellNumber(row, col);
      const cell = document.createElement("div");
      cell.className = "sl-cell";
      cell.dataset.num = num;
      if (LADDERS[num]){ cell.classList.add("ladder"); cell.textContent = num + "\u2191" + LADDERS[num]; }
      else if (SNAKES[num]){ cell.classList.add("snake"); cell.textContent = num + "\u2193" + SNAKES[num]; }
      else cell.textContent = num;
      const tokenLayer = document.createElement("div");
      tokenLayer.className = "sl-tokens";
      tokenLayer.id = "tok-" + num;
      cell.appendChild(tokenLayer);
      boardEl.appendChild(cell);
    }
  }
}

function initGame(){
  players = [];
  for (let i = 0; i < playerCount; i++){
    players.push({ color: COLORS[i], name: NAMES[i], isHuman: i === 0, pos: 0 });
  }
  current = 0;
  gameOver = false;
  rolling = false;
  winOverlay.classList.add("hidden");
  diceValueEl.textContent = "–";
  rollBtn.disabled = false;
  buildBoard();
  renderTokens();
  updateHud();
  statusLine.textContent = `${players[current].name}'s turn — roll the dice.`;
}

function renderTokens(){
  document.querySelectorAll(".sl-tokens").forEach(el => el.innerHTML = "");
  players.forEach(p => {
    if (p.pos < 1) return;
    const layer = document.getElementById("tok-" + p.pos);
    if (!layer) return;
    const dot = document.createElement("div");
    dot.className = "sl-token";
    dot.style.background = p.color;
    layer.appendChild(dot);
  });
}

function updateHud(){
  turnHud.innerHTML = players.map((p, i) => {
    const active = i === current ? "border-bottom:2px solid " + p.color : "";
    return `<div class="stat" style="${active}"><strong style="color:${p.color}">${p.pos}</strong><span>${p.name}</span></div>`;
  }).join("");
}

function rollDice(){
  if (gameOver || rolling) return;
  rolling = true;
  rollBtn.disabled = true;
  const roll = 1 + Math.floor(Math.random() * 6);
  diceValueEl.textContent = roll;
  const p = players[current];
  const target = p.pos + roll;

  if (target > 100){
    statusLine.textContent = `${p.name} rolled ${roll} — needs exact number, stays on ${p.pos}.`;
    setTimeout(nextTurn, 700);
    return;
  }

  p.pos = target;
  renderTokens();
  updateHud();

  setTimeout(() => {
    let msg = `${p.name} rolled ${roll} and moved to ${p.pos}.`;
    if (LADDERS[p.pos]){
      msg += ` Climbed a ladder to ${LADDERS[p.pos]}!`;
      p.pos = LADDERS[p.pos];
    } else if (SNAKES[p.pos]){
      msg += ` Bitten by a snake down to ${SNAKES[p.pos]}!`;
      p.pos = SNAKES[p.pos];
    }
    renderTokens();
    updateHud();
    statusLine.textContent = msg;

    if (p.pos === 100){
      finishGame(p);
      return;
    }
    setTimeout(nextTurn, 700);
  }, 350);
}

function nextTurn(){
  rolling = false;
  current = (current + 1) % playerCount;
  diceValueEl.textContent = "–";
  updateHud();
  const p = players[current];
  statusLine.textContent = `${p.name}'s turn — roll the dice.`;
  rollBtn.disabled = false;
  if (!p.isHuman) setTimeout(rollDice, 700);
}

function finishGame(winner){
  gameOver = true;
  rollBtn.disabled = true;
  winTitle.textContent = `${winner.name} reaches square 100! 🏆`;
  winTitle.style.color = winner.color;
  winOverlay.classList.remove("hidden");
}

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
