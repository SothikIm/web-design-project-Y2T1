import gc from "./gameClass.js";
import gs from "./storage.js";

const gameGrid = document.getElementById("gameGrid"); 


const addGameToGrid = (game) => {
    gameGrid.innerHTML += `
    <article class="card admin-game" style="--game: #5b7cff" data-id="${game.id}">
        <div class="admin-game-top">
        <div class="game-logo" style="--game: ${game.gameColor}">
            ${game.gameLogo
                ? `<img src="${game.gameLogo}" alt="${game.title}'s logo" />`
                : `<span class="game-logo-fallback">${game.shortTitle}</span>`
            }
        </div>
        <div>
            <span class="kicker">${game.shortTitle}</span>
            <h3>${game.title}</h3>
        </div>
        <button
            type="button"
            role="switch"
            class="toggle ${game.action ? 'on' : ''}"
        >
            <i></i>
        </button>
        </div>
        <dl class="admin-game-meta">
            <div>
                <dt data-i18n="currencyLabel">Currency</dt>
                <dd data-i18n="diamonds">${game.currency}</dd>
            </div>
            <div>
                <dt data-i18n="packagesLabel">Packages</dt>
                <dd>${game.allPackagesLength}</dd>
            </div>
            <div>
                <dt data-i18n="priceRange">Price range</dt>
                <dd>$${game.minPrice}–$${game.maxPrice}</dd>
            </div>
            <div>
                <dt data-i18n="orders">Orders</dt>
                <dd>10</dd>
            </div>
        </dl>
        <div class="admin-game-actions">
        <button class="secondary-button edit-btn">
            <span class="material-symbols-outlined" style="font-size: 1.2rem;">
            edit
            </span>
            <span data-i18n="edit">Edit</span>
        </button>
        <button class="secondary-button delete-game-btn">
            <span class="material-symbols-outlined" style="font-size: 1.1rem;">
            delete
            </span>
            <span data-i18n="deleteGame">Delete game</span>
        </button>
        </div>
    </article>
    `;
}
function renderGame(){
    const games = gs.getGames();
    // console.log(games);
    if(gameGrid.innerHTML !== "") gameGrid.innerHTML = "";
    games.forEach(game => {
        addGameToGrid(game);
    });
    if (games.length === 0) {
        gameGrid.innerHTML = `<div class="card" data-i18n="noGamesAvailable">No games available.</div>`;
    }
    window.translatePage?.(document.documentElement.lang);

const toggleBtn = document.querySelectorAll(".card .toggle");
    toggleBtn.forEach(btn => {
        btn.addEventListener("click", (e) => {
            const id = Number(e.target.closest(".card").dataset.id);
            const game = gs.getGames().find(g => g.id === id);
            game.action = !game.action;
            gs.updateGame(id, {action: game.action});
            if(game.action)
                btn.classList.add("on");
            else
                btn.classList.remove("on");
        });
    });
}

const modalForm = document.getElementById("modalForm");
const shortName = document.getElementById("shortName");
const englishTitle = document.getElementById("englishTitle");
const khmerTitle = document.getElementById("khmerTitle");
const gameCurrency = document.getElementById("currency");
const modalBtn = document.getElementById("modalBtn");
const inputImg = document.getElementById("inputImg");

function getImgBase64(file){
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
    });
}

function validForm(){
    shortName.value = shortName.value.trim();
    gameCurrency.value = gameCurrency.value.trim();
    englishTitle.value = englishTitle.value.trim();
    khmerTitle.value = khmerTitle.value.trim();

    return modalForm.reportValidity();
}

function createGame({title, shortTitle, gameColor, currency, khmerTitle=null, gameLogo=null}) {
    const game = new gc.Game({
        title: title,
        shortTitle: shortTitle,
        gameColor: gameColor,
        currency: currency,
        khmerTitle: khmerTitle,
        gameLogo: gameLogo
    });
    gs.addGame(game);
}

const primaryBtn = document.querySelector(".primary-button");
const modalGame = document.getElementById("modal-game");
const modalClose = document.querySelector(".modal-close");
modalClose.addEventListener("click", closeModal);
const cancelBtn = document.getElementById("cancelBtn");
cancelBtn.addEventListener("click", closeModal);

let editGame = null;

function openModal(game){
    editGame = game;
    if(game != null){
        document.querySelector(".modal-card h2").textContent = `Edit ${game.shortTitle}`;
        document.querySelector(".modal-sub").textContent = "Changes show in the store right away.";
        document.getElementById("gameModalLogo").innerHTML = `${game.gameLogo
                ? `<img src="${game.gameLogo}" alt="${game.title}'s logo" id="modalImgLogo"/>`
                : `<span class="game-logo-fallback">${game.shortTitle}</span>`
            };`
        shortName.value = game.shortTitle;
        currency.value = game.currency;
        englishTitle.value = game.title;
        khmerTitle.value = game.khmerTitle ? game.khmerTitle : "";
        const pickColor = document.getElementById("pickColor");
        pickColor.value = game.gameColor;
        const pickColorValue = document.getElementById("pickColorValue");
        pickColorValue.textContent = game.gameColor;
        pickColor.addEventListener("input", () => {
            pickColorValue.textContent = pickColor.value;
        });
        const checkServerId = document.getElementById("checkServerId");
        if(game.needServerId)
            checkServerId.checked = true;
        else
            checkServerId.checked = false;
        modalBtn.textContent = "Edit Game";
    }else{
        document.querySelector(".modal-card h2").textContent = `Add a game`;
        document.querySelector(".modal-sub").textContent = "Add the game, then set up its packages and prices.";
        document.getElementById("gameModalLogo").innerHTML = `<span class="game-logo-fallback">NE</span>`;
        shortName.value = "";
        gameCurrency.value = "";
        englishTitle.value = "";
        khmerTitle.value = "";
        const pickColor = document.getElementById("pickColor");
        pickColor.value = "#6255e7";
        const pickColorValue = document.getElementById("pickColorValue");
        pickColorValue.textContent = "#6255e7";
        pickColor.addEventListener("input", () => {
            pickColorValue.textContent = pickColor.value;
        });
        const checkServerId = document.getElementById("checkServerId");
        checkServerId.checked = false;
        modalBtn.textContent = "Add Game";
    }
    modalGame.hidden = false;
}

inputImg.addEventListener("change", async () => {
    const file = inputImg.files[0];
    if(!file) return;
    const gameModalLogo = document.getElementById("gameModalLogo");
    let img = gameModalLogo.querySelector("img");
    let span = gameModalLogo.querySelector("span");
    if(!img) {
        if(span) gameModalLogo.removeChild(span);
        img = document.createElement("img");
        gameModalLogo.appendChild(img);
    }
    img.src = URL.createObjectURL(file);
});

modalForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    validForm();
    let gameLogo = editGame?.gameLogo || null;
    if(inputImg.files.length > 0){
        gameLogo = await getImgBase64(inputImg.files[0]);
    }
    if(!editGame){
        createGame({
            title: englishTitle.value, 
            shortTitle: shortName.value,
            gameColor: pickColor.value,
            currency: currency.value,
            khmerTitle: khmerTitle.value==="" ? khmerTitle.value : null,
            gameLogo: gameLogo,
        });
    }else{
        e.preventDefault();
        validForm();
        gs.updateGame(editGame.id, {
            title: englishTitle.value, 
            shortTitle: shortName.value,
            gameColor: pickColor.value,
            currency: currency.value,
            khmerTitle: khmerTitle.value==="" ? khmerTitle.value : null,
            gameLogo: gameLogo,
        });
    }
    closeModal();
    renderGame();
});

function closeModal(){
    modalGame.hidden = true;
}

primaryBtn.addEventListener("click", () => {openModal(null)});

gameGrid.addEventListener("click", e => {
    const button = e.target.closest("button");
    const card = button?.closest(".card");
    if (!card) return;

    const gameId = Number(card.dataset.id);
    const game = gs.getGames().find(item => item.id === gameId);
    if (!game) return;

    if (button.classList.contains("edit-btn")) {
        openModal(game);
        return;
    }

    if (button.classList.contains("delete-game-btn")) {
        const message = window.translateText?.("confirmDeleteGame")
            ?? "Delete {game}? This also removes its packages.";
        if (!window.confirm(message.replace("{game}", game.title))) return;

        gs.deleteGame(gameId);
        renderGame();
    }
});

modalGame.addEventListener("click", (event) => {
    if(event.target === modalGame)
        closeModal();
});

renderGame();