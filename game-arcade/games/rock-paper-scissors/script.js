const youChoiceEl = document.getElementById("you-choice");
const cpuChoiceEl = document.getElementById("cpu-choice");
const resultLine = document.getElementById("result-line");
const scoreYouEl = document.getElementById("score-you");
const scoreCpuEl = document.getElementById("score-cpu");
const resetBtn = document.getElementById("reset-btn");
const choiceButtons = document.querySelectorAll(".rps-btn");

const ICONS = { rock: "✊", paper: "✋", scissors: "✌️" };
const BEATS = { rock: "scissors", paper: "rock", scissors: "paper" };
const WIN_SCORE = 5;

let scoreYou = 0, scoreCpu = 0, locked = false;

function play(choice){
  if (locked) return;
  const cpuChoice = ["rock","paper","scissors"][Math.floor(Math.random()*3)];

  youChoiceEl.textContent = ICONS[choice];
  cpuChoiceEl.textContent = ICONS[cpuChoice];
  youChoiceEl.classList.add("shake");
  cpuChoiceEl.classList.add("shake");
  setTimeout(() => {
    youChoiceEl.classList.remove("shake");
    cpuChoiceEl.classList.remove("shake");
  }, 400);

  youChoiceEl.classList.remove("win","lose");
  cpuChoiceEl.classList.remove("win","lose");

  let outcome;
  if (choice === cpuChoice){
    outcome = "draw";
  } else if (BEATS[choice] === cpuChoice){
    outcome = "you";
    scoreYou++;
    youChoiceEl.classList.add("win");
    cpuChoiceEl.classList.add("lose");
  } else {
    outcome = "cpu";
    scoreCpu++;
    cpuChoiceEl.classList.add("win");
    youChoiceEl.classList.add("lose");
  }

  scoreYouEl.textContent = scoreYou;
  scoreCpuEl.textContent = scoreCpu;

  if (outcome === "draw") resultLine.innerHTML = `Both picked <strong>${choice}</strong> — draw!`;
  else if (outcome === "you") resultLine.innerHTML = `<strong>${choice}</strong> beats <strong>${cpuChoice}</strong> — you score!`;
  else resultLine.innerHTML = `<strong>${cpuChoice}</strong> beats <strong>${choice}</strong> — CPU scores!`;

  if (scoreYou >= WIN_SCORE || scoreCpu >= WIN_SCORE){
    locked = true;
    resultLine.innerHTML = scoreYou > scoreCpu
      ? `🏆 <strong>You win the match!</strong> Reset to play again.`
      : `<strong>CPU wins the match.</strong> Reset to try again.`;
  }
}

choiceButtons.forEach(btn => btn.addEventListener("click", () => play(btn.dataset.choice)));

resetBtn.addEventListener("click", () => {
  scoreYou = 0; scoreCpu = 0; locked = false;
  scoreYouEl.textContent = 0; scoreCpuEl.textContent = 0;
  youChoiceEl.textContent = "❔"; cpuChoiceEl.textContent = "❔";
  youChoiceEl.classList.remove("win","lose");
  cpuChoiceEl.classList.remove("win","lose");
  resultLine.textContent = "First to 5 wins takes the match. Choose your move below.";
});
