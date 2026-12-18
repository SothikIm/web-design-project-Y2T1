import gs from "./storage.js";

const games = gs.getGames();
const gameTabs = document.querySelector(".game-tabs");

// get game id in current tab
function getGameIdOnSelectedTab(){
    const activeTab = document.querySelector(".game-tabs button.active");
    return activeTab ? Number(activeTab.dataset.id) : null;
}

// get game in current tab
function getGame(){
    const gameId = getGameIdOnSelectedTab();
    return gs.getGames().filter(g => g.id === gameId)[0];
}

function selectTab(gameId){
    const tabs = document.querySelectorAll(".game-tabs button");
    tabs.forEach(tab => {
        const isActive = tab.dataset.id === String(gameId);
        tab.classList.toggle("active", isActive);
    });
}

function buildTabs(gameId){
    gameTabs.innerHTML = "";
    games.forEach(game => {
        gameTabs.innerHTML += `
        <button role="tab" class="" style="--game: ${game.gameColor}" data-id="${game.id}">
            <div class="game-logo" style="--game: ${game.gameColor}">
            <img alt="Mobile Legends: Bang Bang logo" src="${game.gameLogo}" />
            </div>
            <span>${game.shortTitle}</span><small>${game.allPackagesLength}</small>
        </button>
        `;
        selectTab(gameId);
    });
}

// load card header
const cardHeader = document.getElementById("cardHeader");
function buildCardHeader(){
    const game = getGame();
    cardHeader.innerHTML = `
    <div>
        <h2>${game.title}</h2>
        <p data-en="Prices in USD · amounts in Diamonds. Popular packages also appear in the &quot;Popular choices&quot; row." data-km="តម្លៃជា USD · ចំនួនជា ពេជ្រ។ កញ្ចប់ពេញនិយមក៏បង្ហាញក្នុងជួរ «ជម្រើសពេញនិយម» ផងដែរ។">
        Prices in USD · amounts in ${game.currency}. Popular packages also appear in the "Popular choices" row.
        </p>
    </div>
    <div class="head-actions">
        <button class="secondary-button" data-en="Sort by amount" data-km="តម្រៀបតាមចំនួន">Sort by price</button>
        <button class="secondary-button">
        <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
        >
            <path d="M12 5v14M5 12h14"></path>
        </svg>
        <span data-en="Add package" data-km="បន្ថែមកញ្ចប់">Add package</span>
        </button>
    </div>
    `;
}

// build a table row
const tableBody = document.querySelector("#tableData tbody");
function createTableRow(pkg){
    tableBody.innerHTML += `
    <tr>
        <td class="input-img">
        <label for="img">
            <img src="./asset/mcgg_logo.png" alt="" width="50px">
            <input type="file" id="img" accept="image/*" hidden>
        </label>
        </td>
        <td><input inputmode="numeric" placeholder="0" aria-label="Amount" value="86" /></td>
        <td><input inputmode="numeric" placeholder="—" aria-label="Bonus" value="8" /></td>
        <td>
        <div class="price-input">
            <span>$</span><input inputmode="decimal" placeholder="0.00" aria-label="Price" value="1.49" />
        </div>
        </td>
        <td>
            <select name="package-type" id="packageType" class="package-type">
                <option value="currency">Diamonds</option>
                <option value="passes">Weekly Diamond</option>
                <option value="passes">Weekly Elite Pack</option>
                <option value="passes">Twilight Pass</option>
            </select>
        </td>
        <td class="center"><input aria-label="Popular" type="checkbox" checked /></td>
        <td class="center">
        <button
            type="button"
            role="switch"
            aria-checked="true"
            aria-label="On sale"
            class="toggle on"
        >
            <i></i>
        </button>
        </td>
        <td>
        <button class="icon-button small" aria-label="Delete package">
            <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
            >
            <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"></path>
            </svg>
        </button>
        </td>
    </tr>
    `;
}

// work when user tab on tab
gameTabs.addEventListener("click", e => {
    const tab = e.target.closest("button");
    let gameId = null;
    if(tab) gameId = Number(tab.dataset.id);
    renderPage(gameId);
});

function renderPage(gameId){
    buildTabs(gameId);
    buildCardHeader();
    createTableRow();
}

renderPage(1);
