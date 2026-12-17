import gs from "./storage.js";

const games = gs.getGames();
const gameTabs = document.querySelector(".game-tabs");

function selectTab(gameId){
    const tabs = document.querySelectorAll(".game-tabs button");
    tabs.forEach(tab => {
        const isActive = tab.dataset.id === String(gameId);
        tab.classList.toggle("active", isActive);
    });
}

function buildTabs(gameId){
    games.forEach(game => {
        gameTabs.innerHTML += `
        <button role="tab" class="" style="--game: ${game.gameColor}" data-id="${game.id}">
            <div class="game-logo" style="--game: ${game.gameColor}">
            <img alt="Mobile Legends: Bang Bang logo" src="${game.gameLogo}" />
            </div>
            <span>${game.shortTitle}</span><small>${game.allPackages}</small>
        </button>
        `;
        selectTab(gameId);
    });
}

function renderPage(){
    buildTabs(1);
    gameTabs.addEventListener("click", e => {
        const tab = e.target.closest("button");
        if(tab) selectTab(tab.dataset.id);
    })
}

renderPage();