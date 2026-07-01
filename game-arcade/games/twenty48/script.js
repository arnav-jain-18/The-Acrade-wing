const gridEl = document.getElementById("grid");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");
const resetBtn = document.getElementById("reset-btn");
const overOverlay = document.getElementById("over-overlay");
const overTitle = document.getElementById("over-title");
const overScore = document.getElementById("over-score");
const overRestart = document.getElementById("over-restart");

const SIZE = 4;
let board, score, best, won, gameOver;

best = parseInt(localStorage?.getItem?.("2048-best") || "0", 10) || 0;
bestEl.textContent = best;

function emptyBoard(){ return Array.from({length: SIZE}, () => Array(SIZE).fill(0)); }

function addRandomTile(){
  const empties = [];
  for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) if (!board[r][c]) empties.push([r,c]);
  if (!empties.length) return;
  const [r, c] = empties[Math.floor(Math.random()*empties.length)];
  board[r][c] = Math.random() < 0.9 ? 2 : 4;
}

function reset(){
  board = emptyBoard();
  score = 0; won = false; gameOver = false;
  scoreEl.textContent = 0;
  overOverlay.classList.add("hidden");
  addRandomTile(); addRandomTile();
  render();
}

function render(){
  gridEl.innerHTML = "";
  for (let r = 0; r < SIZE; r++){
    for (let c = 0; c < SIZE; c++){
      const tile = document.createElement("div");
      tile.className = "tile";
      const v = board[r][c];
      if (v){ tile.textContent = v; tile.dataset.v = v; }
      gridEl.appendChild(tile);
    }
  }
}

function slideRowLeft(row){
  const filtered = row.filter(v => v);
  const result = [];
  let gained = 0;
  for (let i = 0; i < filtered.length; i++){
    if (filtered[i] === filtered[i+1]){
      const merged = filtered[i] * 2;
      result.push(merged);
      gained += merged;
      if (merged === 2048) won = true;
      i++;
    } else {
      result.push(filtered[i]);
    }
  }
  while (result.length < SIZE) result.push(0);
  return { row: result, gained };
}

function rotateBoard(b){
  const nb = emptyBoard();
  for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) nb[c][SIZE-1-r] = b[r][c];
  return nb;
}

function move(direction){
  if (gameOver) return;
  let rotations = { left: 0, up: 1, right: 2, down: 3 }[direction];
  let working = board;
  for (let i = 0; i < rotations; i++) working = rotateBoard(working);

  let moved = false, gainedTotal = 0;
  const newBoard = working.map(row => {
    const before = row.join(",");
    const { row: newRow, gained } = slideRowLeft(row);
    if (newRow.join(",") !== before) moved = true;
    gainedTotal += gained;
    return newRow;
  });

  let result = newBoard;
  for (let i = 0; i < (4 - rotations) % 4; i++) result = rotateBoard(result);

  if (!moved) return;
  board = result;
  score += gainedTotal;
  scoreEl.textContent = score;
  if (score > best){ best = score; bestEl.textContent = best; try{ localStorage.setItem("2048-best", best); }catch(e){} }
  addRandomTile();
  render();

  if (won){
    gameOver = true;
    overTitle.textContent = "You reached 2048! 🎉";
    overScore.textContent = `Score: ${score}`;
    overOverlay.classList.remove("hidden");
    return;
  }
  if (!hasMoves()){
    gameOver = true;
    overTitle.textContent = "Game Over";
    overScore.textContent = `Final score: ${score}`;
    overOverlay.classList.remove("hidden");
  }
}

function hasMoves(){
  for (let r = 0; r < SIZE; r++){
    for (let c = 0; c < SIZE; c++){
      if (!board[r][c]) return true;
      if (c < SIZE-1 && board[r][c] === board[r][c+1]) return true;
      if (r < SIZE-1 && board[r][c] === board[r+1][c]) return true;
    }
  }
  return false;
}

const KEY_MAP = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down" };
document.addEventListener("keydown", (e) => {
  if (KEY_MAP[e.key]){ e.preventDefault(); move(KEY_MAP[e.key]); }
});

let touchStart = null;
gridEl.addEventListener("touchstart", (e) => { touchStart = e.touches[0]; }, {passive:true});
gridEl.addEventListener("touchend", (e) => {
  if (!touchStart) return;
  const dx = e.changedTouches[0].clientX - touchStart.clientX;
  const dy = e.changedTouches[0].clientY - touchStart.clientY;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
  if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? "right" : "left");
  else move(dy > 0 ? "down" : "up");
  touchStart = null;
});

resetBtn.addEventListener("click", reset);
overRestart.addEventListener("click", reset);

reset();
