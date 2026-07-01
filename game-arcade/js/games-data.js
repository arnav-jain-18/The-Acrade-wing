const GAMES = [
  // ---- Board Games wing ----
  { id: "tic-tac-toe", name: "Tic Tac Toe", icon: "✕", desc: "Classic 3x3 grid duel. Play a friend or challenge the CPU.", players: "1-2 Players", wing: "board", glow: "var(--teal)" },
  { id: "connect-four", name: "Connect Four", icon: "🔴", desc: "Drop discs, line up four in a row before your rival does.", players: "2 Players", wing: "board", glow: "var(--coral)" },
  { id: "ludo", name: "Ludo", icon: "🎲", desc: "Race four tokens home. Roll sixes, send rivals packing.", players: "2-4 Players", wing: "board", glow: "var(--amber)" },
  { id: "snake-ladder", name: "Snake & Ladder", icon: "🪜", desc: "Climb ladders, dodge snakes, first to square 100 wins.", players: "2-4 Players", wing: "board", glow: "var(--teal)" },
  { id: "carrom", name: "Carrom", icon: "⚪", desc: "Aim your striker, pocket the coins, sink the queen.", players: "1-2 Players", wing: "board", glow: "var(--coral)" },

  // ---- Arcade Classics wing ----
  { id: "snake", name: "Snake", icon: "🐍", desc: "Guide the snake, eat, grow — don't bite your own tail.", players: "1 Player", wing: "arcade", glow: "var(--amber)" },
  { id: "pong", name: "Pong", icon: "🏓", desc: "The arcade original. First to 7 points beats the CPU.", players: "1 Player", wing: "arcade", glow: "var(--teal)" },
  { id: "brick-breaker", name: "Brick Breaker", icon: "🧱", desc: "Bounce the ball, clear every brick, don't drop it.", players: "1 Player", wing: "arcade", glow: "var(--coral)" },
  { id: "whack-a-mole", name: "Whack-a-Mole", icon: "🔨", desc: "Moles pop fast. Tap them before they duck back down.", players: "1 Player", wing: "arcade", glow: "var(--amber)" },

  // ---- Puzzle & Quick Play wing ----
  { id: "twenty48", name: "2048", icon: "🔢", desc: "Slide and merge tiles to reach the elusive 2048 tile.", players: "1 Player", wing: "puzzle", glow: "var(--teal)" },
  { id: "memory-match", name: "Memory Match", icon: "🃏", desc: "Flip cards, find pairs, beat your best move count.", players: "1 Player", wing: "puzzle", glow: "var(--coral)" },
  { id: "rock-paper-scissors", name: "Rock Paper Scissors", icon: "✊", desc: "Best of the classics — outsmart the CPU, first to 5.", players: "1 Player", wing: "puzzle", glow: "var(--amber)" },
];

const WINGS = [
  { id: "board", title: "Board Games Wing", tag: "Turn-based · Local multiplayer" },
  { id: "arcade", title: "Arcade Classics Wing", tag: "Fast reflexes · High scores" },
  { id: "puzzle", title: "Puzzle & Quick Play Wing", tag: "Bite-sized · Solo brain teasers" },
];
