const gridEl = document.getElementById("grid");
const movesEl = document.getElementById("moves");
const timeEl = document.getElementById("time");
const bestEl = document.getElementById("best");
const resetBtn = document.getElementById("reset-btn");
const winOverlay = document.getElementById("win-overlay");
const winStats = document.getElementById("win-stats");
const winRestart = document.getElementById("win-restart");

const ICONS = ["🎮","🕹️","👾","🎲","🏆","⭐","🔥","💎"];

let cards, flipped, matchedCount, moves, seconds, timerId, locked;

let best = parseInt(localStorage?.getItem?.("memory-best") || "0", 10) || 0;
bestEl.textContent = best || "–";

function shuffle(arr){
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--){
    const j = Math.floor(Math.random() * (i+1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function reset(){
  clearInterval(timerId);
  cards = shuffle([...ICONS, ...ICONS]);
  flipped = [];
  matchedCount = 0;
  moves = 0;
  seconds = 0;
  locked = false;
  movesEl.textContent = 0;
  timeEl.textContent = "0:00";
  winOverlay.classList.add("hidden");
  render();
  timerId = setInterval(() => {
    seconds++;
    const m = Math.floor(seconds/60), s = seconds%60;
    timeEl.textContent = `${m}:${s.toString().padStart(2,"0")}`;
  }, 1000);
}

function render(){
  gridEl.innerHTML = "";
  cards.forEach((icon, i) => {
    const card = document.createElement("div");
    card.className = "card";
    card.dataset.i = i;
    card.innerHTML = `
      <div class="card-inner">
        <div class="card-face card-back">?</div>
        <div class="card-face card-front">${icon}</div>
      </div>`;
    card.addEventListener("click", () => flipCard(i));
    gridEl.appendChild(card);
  });
}

function flipCard(i){
  if (locked) return;
  const el = gridEl.children[i];
  if (el.classList.contains("flipped") || el.classList.contains("matched")) return;
  el.classList.add("flipped");
  flipped.push(i);

  if (flipped.length === 2){
    moves++;
    movesEl.textContent = moves;
    locked = true;
    const [a, b] = flipped;
    if (cards[a] === cards[b]){
      gridEl.children[a].classList.add("matched");
      gridEl.children[b].classList.add("matched");
      matchedCount++;
      flipped = [];
      locked = false;
      if (matchedCount === ICONS.length) finishGame();
    } else {
      setTimeout(() => {
        gridEl.children[a].classList.remove("flipped");
        gridEl.children[b].classList.remove("flipped");
        flipped = [];
        locked = false;
      }, 700);
    }
  }
}

function finishGame(){
  clearInterval(timerId);
  if (!best || moves < best){
    best = moves;
    bestEl.textContent = best;
    try{ localStorage.setItem("memory-best", best); } catch(e){}
  }
  winStats.textContent = `${moves} moves · ${timeEl.textContent}`;
  winOverlay.classList.remove("hidden");
}

resetBtn.addEventListener("click", reset);
winRestart.addEventListener("click", reset);

reset();
