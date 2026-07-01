const gridEl = document.getElementById("grid");
const scoreEl = document.getElementById("score");
const timeEl = document.getElementById("time");
const bestEl = document.getElementById("best");
const startBtn = document.getElementById("start-btn");
const overOverlay = document.getElementById("over-overlay");
const overScore = document.getElementById("over-score");
const overRestart = document.getElementById("over-restart");

const HOLE_COUNT = 9;
const GAME_TIME = 30;

let holes = [];
let score = 0, timeLeft = GAME_TIME, best = 0;
let popTimer = null, countdownTimer = null, running = false;
let activeHole = -1;

best = parseInt(localStorage?.getItem?.("wam-best") || "0", 10) || 0;
bestEl.textContent = best;

function buildGrid(){
  gridEl.innerHTML = "";
  holes = [];
  for (let i = 0; i < HOLE_COUNT; i++){
    const hole = document.createElement("div");
    hole.className = "hole";
    const mole = document.createElement("div");
    mole.className = "mole";
    mole.textContent = "🐹";
    hole.appendChild(mole);
    hole.addEventListener("click", () => whack(i));
    gridEl.appendChild(hole);
    holes.push(hole);
  }
}

function popRandom(){
  if (activeHole >= 0) holes[activeHole].classList.remove("up", "hit");
  activeHole = Math.floor(Math.random() * HOLE_COUNT);
  holes[activeHole].classList.add("up");
  const upTime = Math.max(450, 950 - score * 5);
  popTimer = setTimeout(() => {
    if (activeHole >= 0) holes[activeHole].classList.remove("up");
    activeHole = -1;
    if (running) popTimer = setTimeout(popRandom, 250);
  }, upTime);
}

function whack(i){
  if (!running || i !== activeHole) return;
  holes[i].classList.add("hit");
  score += 10;
  scoreEl.textContent = score;
  clearTimeout(popTimer);
  holes[i].classList.remove("up");
  activeHole = -1;
  popTimer = setTimeout(popRandom, 200);
}

function startGame(){
  clearTimeout(popTimer);
  clearInterval(countdownTimer);
  buildGrid();
  score = 0; timeLeft = GAME_TIME;
  scoreEl.textContent = 0;
  timeEl.textContent = timeLeft;
  overOverlay.classList.add("hidden");
  running = true;
  popRandom();
  countdownTimer = setInterval(() => {
    timeLeft--;
    timeEl.textContent = timeLeft;
    if (timeLeft <= 0) endGame();
  }, 1000);
}

function endGame(){
  running = false;
  clearTimeout(popTimer);
  clearInterval(countdownTimer);
  if (score > best){
    best = score;
    bestEl.textContent = best;
    try{ localStorage.setItem("wam-best", best); } catch(e){}
  }
  overScore.textContent = `Score: ${score}`;
  overOverlay.classList.remove("hidden");
}

startBtn.addEventListener("click", startGame);
overRestart.addEventListener("click", startGame);

buildGrid();
