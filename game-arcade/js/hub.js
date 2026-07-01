function renderHub(){
  const main = document.getElementById("wings");
  main.innerHTML = WINGS.map(wing => {
    const games = GAMES.filter(g => g.wing === wing.id);
    const cards = games.map(g => `
      <a class="cabinet" style="--glow:${g.glow}" href="games/${g.id}/index.html">
        <div class="cabinet-marquee">
          <span class="cabinet-icon">${g.icon}</span>
          <h3>${g.name}</h3>
          <p>${g.desc}</p>
        </div>
        <div class="cabinet-footer">
          <span class="cabinet-players mono">${g.players}</span>
          <span class="cabinet-play">Play</span>
        </div>
      </a>
    `).join("");

    return `
      <section class="wing">
        <div class="wing-head">
          <h2>${wing.title}</h2>
          <span class="wing-tag mono">${wing.tag} · ${games.length} games</span>
        </div>
        <div class="cabinet-grid">${cards}</div>
      </section>
    `;
  }).join("");

  document.getElementById("total-games").textContent = GAMES.length;
}

document.addEventListener("DOMContentLoaded", renderHub);
