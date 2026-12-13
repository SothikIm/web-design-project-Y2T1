import gs from "./storage.js";

const gamesContainer = document.getElementById("gamesContainer");

const games = gs.getGames();

function lightenColor(hex, amount = 0.95) {
    // Remove #
    hex = hex.replace("#", "");

    // Convert HEX to RGB
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);

    // Mix with white
    const newR = Math.round(r + (255 - r) * amount);
    const newG = Math.round(g + (255 - g) * amount);
    const newB = Math.round(b + (255 - b) * amount);

    // Convert RGB back to HEX
    return "#" + [newR, newG, newB]
        .map(value => value.toString(16).padStart(2, "0"))
        .join("");
}

function getBestComboColor(hex) {
    const lighter = lightenColor(hex, 0.4);

    return `linear-gradient(135deg, ${lighter}, ${hex})`;
}

games.forEach(game => {
    gamesContainer.innerHTML += `
        <a
            href="pageLink.html?id=${game.id}"
            class="game-card"
            style="--game: ${game.gameColor}"
        >
            <div class="game-art" style="background-color: ${lightenColor(game.gameColor)};">
                <div class="game-logo game-logo-large">
                    <img src="${game.gameLogo}" alt="${game.title}">
                </div>
            </div>

            <div class="game-card-info">
                <div>
                    <span>${game.shortTitle}</span>
                    <h3>${game.title}</h3>
                </div>
                <span class="card-arrow">→</span>
            </div>
        </a>
    `;
});