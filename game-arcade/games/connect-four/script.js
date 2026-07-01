const ROWS = 6, COLS = 7;
const boardEl = document.getElementById("board");
const turnEl = document.getElementById("turn-indicator");
const resetBtn = document.getElementById("reset-btn");
const scoreREl = document.getElementById("score-r");
const scoreYEl = document.getElementById("score-y");

let grid, current, gameOver;
let scores = { R: 0, Y: 0 };

function init(){
  grid = Array.from({length: ROWS}, () => Array(COLS).fill(null));
  current = "R";
  gameOver = false;
  render();
  updateTurn();
}

function render(){
  boardEl.innerHTML = "";
  for (let r = 0; r < ROWS; r++){
    for (let c = 0; c < COLS; c++){
      const cell = document.createElement("div");
      const val = grid[r][c];
      cell.className = "cell col-hover" + (val ? " " + val.toLowerCase() : "");
      cell.dataset.col = c;
      cell.addEventListener("click", () => drop(c));
      boardEl.appendChild(cell);
    }
  }
}

function drop(col){
  if (gameOver) return;
  for (let r = ROWS - 1; r >= 0; r--){
    if (!grid[r][col]){
      grid[r][col] = current;
      const win = checkWin(r, col);
      render();
      if (win){
        win.forEach(([wr, wc]) => {
          boardEl.children[wr * COLS + wc].classList.add("win");
        });
        gameOver = true;
        scores[current]++;
        scoreREl.textContent = scores.R;
        scoreYEl.textContent = scores.Y;
        turnEl.textContent = `${current === "R" ? "Red" : "Yellow"} connects four and wins!`;
        return;
      }
      if (grid.every(row => row.every(v => v))){
        gameOver = true;
        turnEl.textContent = "Board full — it's a draw!";
        return;
      }
      current = current === "R" ? "Y" : "R";
      updateTurn();
      return;
    }
  }
}

function checkWin(r, c){
  const player = grid[r][c];
  const dirs = [[0,1],[1,0],[1,1],[1,-1]];
  for (const [dr, dc] of dirs){
    let cells = [[r,c]];
    for (let sign of [1, -1]){
      let rr = r + dr*sign, cc = c + dc*sign;
      while (rr >= 0 && rr < ROWS && cc >= 0 && cc < COLS && grid[rr][cc] === player){
        cells.push([rr, cc]);
        rr += dr*sign; cc += dc*sign;
      }
    }
    if (cells.length >= 4) return cells;
  }
  return null;
}

function updateTurn(){
  turnEl.textContent = `${current === "R" ? "Red" : "Yellow"}'s turn`;
}

resetBtn.addEventListener("click", init);
init();
