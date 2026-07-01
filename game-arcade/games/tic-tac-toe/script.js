const boardEl = document.getElementById("board");
const turnEl = document.getElementById("turn-indicator");
const modeBtn = document.getElementById("mode-toggle");
const resetBtn = document.getElementById("reset-btn");
const scoreXEl = document.getElementById("score-x");
const scoreOEl = document.getElementById("score-o");
const scoreDrawEl = document.getElementById("score-draw");

const LINES = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6],
];

let board = Array(9).fill(null);
let current = "X";
let vsCPU = false;
let gameOver = false;
let scores = { X: 0, O: 0, draw: 0 };

function render(){
  boardEl.innerHTML = "";
  board.forEach((val, i) => {
    const cell = document.createElement("div");
    cell.className = "cell" + (val ? " " + val.toLowerCase() : "");
    cell.textContent = val || "";
    cell.addEventListener("click", () => handleMove(i));
    boardEl.appendChild(cell);
  });
}

function checkWinner(b){
  for (const [a, c, d] of LINES){
    if (b[a] && b[a] === b[c] && b[a] === b[d]) return { winner: b[a], line: [a, c, d] };
  }
  if (b.every(v => v)) return { winner: "draw" };
  return null;
}

function handleMove(i){
  if (gameOver || board[i]) return;
  board[i] = current;
  const result = checkWinner(board);
  if (result){ endRound(result); return; }
  current = current === "X" ? "O" : "X";
  render();
  updateTurnText();

  if (vsCPU && current === "O" && !gameOver){
    setTimeout(cpuMove, 400);
  }
}

function cpuMove(){
  if (gameOver) return;
  const empty = board.map((v,i)=>v?null:i).filter(v=>v!==null);
  // Try to win, else block, else random
  const tryFind = (player) => {
    for (const idx of empty){
      const copy = [...board]; copy[idx] = player;
      const r = checkWinner(copy);
      if (r && r.winner === player) return idx;
    }
    return null;
  };
  const winMove = tryFind("O");
  const blockMove = tryFind("X");
  const idx = winMove ?? blockMove ?? empty[Math.floor(Math.random()*empty.length)];
  board[idx] = "O";
  const result = checkWinner(board);
  if (result){ endRound(result); return; }
  current = "X";
  render();
  updateTurnText();
}

function endRound(result){
  gameOver = true;
  render();
  if (result.line){
    result.line.forEach(i => boardEl.children[i].classList.add("win"));
    scores[result.winner]++;
    turnEl.textContent = `Player ${result.winner} wins this round!`;
  } else {
    scores.draw++;
    turnEl.textContent = "It's a draw!";
  }
  scoreXEl.textContent = scores.X;
  scoreOEl.textContent = scores.O;
  scoreDrawEl.textContent = scores.draw;
}

function updateTurnText(){
  if (gameOver) return;
  const label = vsCPU && current === "O" ? "CPU" : `Player ${current}`;
  turnEl.textContent = `${label}'s turn`;
}

function newRound(){
  board = Array(9).fill(null);
  current = "X";
  gameOver = false;
  render();
  updateTurnText();
}

modeBtn.addEventListener("click", () => {
  vsCPU = !vsCPU;
  modeBtn.textContent = vsCPU ? "Mode: vs CPU" : "Mode: 2 Players";
  newRound();
});

resetBtn.addEventListener("click", newRound);

render();
updateTurnText();
