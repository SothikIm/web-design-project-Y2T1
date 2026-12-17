import Game from "./gameClass.js";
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
            class="toggle on"
        >
            <i></i>
        </button>
        </div>
        <dl class="admin-game-meta">
            <div>
                <dt data-en="Currency" data-km="រូបិយប័ណ្ណ">Currency</dt>
                <dd data-en="Diamonds" data-km="ពេជ្រ">${game.currency}</dd>
            </div>
            <div>
                <dt data-en="Packages" data-km="កញ្ចប់">Packages</dt>
                <dd>${game.allPackages}</dd>
            </div>
            <div>
                <dt data-en="Price range" data-km="ចន្លោះតម្លៃ">Price range</dt>
                <dd>$${game.minPrice}–$${game.maxPrice}</dd>
            </div>
            <div>
                <dt data-en="Orders" data-km="ការបញ្ជាទិញ">Orders</dt>
                <dd>10</dd>
            </div>
        </dl>
        <div class="admin-game-actions">
        <button class="secondary-button edit-btn">
            <span class="material-symbols-outlined" style="font-size: 1.2rem;">
            edit
            </span>
            <span data-en="Edit" data-km="កែសម្រួល">Edit</span>
        </button>
        <button class="secondary-button packages-btn">
            <span class="material-symbols-outlined" style="font-size: 1.1rem;">
            sell
            </span>
            <span data-en="Packages" data-km="កញ្ចប់">Packages</span>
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
}

const modalForm = document.getElementById("modalForm");
const shortName = document.getElementById("shortName");
const englishTitle = document.getElementById("englishTitle");
const khmerTitle = document.getElementById("khmerTitle");
const gameCurrency = document.getElementById("currency");
const modalBtn = document.getElementById("modalBtn");
const inputImg = document.getElementById("inputImg");

function validForm(){
    function checkValidity(input){
        if(input.value === ""){
            input.setCustomValidity("Please enter a valid value.");
            input.reportValidity();
        }else{
            input.setCustomValidity("");
        }
    }
    shortName.value = shortName.value.trim();
    currency.value = currency.value.trim();
    englishTitle.value = englishTitle.value.trim();
    khmerTitle.value = khmerTitle.value.trim();
    checkValidity(shortName);
    checkValidity(currency);
    checkValidity(englishTitle);
    // checkValidity(khmerTitle);
}

function createGame({title, shortTitle, gameColor, currency, khmerTitle=null}) {
    const game = new Game({
        title: title,
        shortTitle: shortTitle,
        gameColor: gameColor,
        currency: currency,
        khmerTitle: khmerTitle,
    });
    gs.addGame(game);
    addGameToGrid(game);
}

const primaryBtn = document.querySelector(".primary-button");
const modalGame = document.getElementById("modal-game");
const modalClose = document.querySelector(".modal-close");
modalClose.addEventListener("click", closeModal);
const cancelBtn = document.getElementById("cancelBtn");
cancelBtn.addEventListener("click", closeModal);



function openModal(game){
    if(game != null){
        document.querySelector(".modal-card h2").textContent = `Edit ${game.shortTitle}`;
        document.querySelector(".modal-sub").textContent = "Changes show in the store right away.";
        document.getElementById("gameModalLogo").innerHTML = `${game.gameLogo
                ? `<img src="${game.gameLogo}" alt="${game.title}'s logo" />`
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
        modalForm.addEventListener("submit", (e) => {
            e.preventDefault();
            validForm();
            console.log("HEllo");
            gs.updateGame(game.id, {
                id: game.id,
                title: englishTitle.value || game.title, 
                shortTitle: shortName.value || game.shortTitle,
                gameColor: pickColor.value || game.pickColor,
                currency: currency.value || game.currency,
                khmerTitle: khmerTitle.value==="" ? khmerTitle.value : null,
                gameLogo: inputImg.value || game.gameLogo,
            });
            closeModal();
            renderGame();
        });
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
        modalForm.addEventListener("submit", (e) => {
            e.preventDefault();
            validForm();
            createGame({
                title: englishTitle.value, 
                shortTitle: shortName.value,
                gameColor: pickColor.value,
                currency: currency.value,
                khmerTitle: khmerTitle.value==="" ? khmerTitle.value : null,
            });
            closeModal();
        });
    }
    modalGame.hidden = false;
}

function closeModal(){
    modalGame.hidden = true;
}

primaryBtn.addEventListener("click", () => {openModal(null)});

modalGame.addEventListener("click", (event) => {
    if(event.target === modalGame)
        closeModal();
});


renderGame();
// const editBtn = gameGrid.querySelectorAll(".edit-btn");
// editBtn.forEach(btn => {
//     btn.addEventListener("click", (e) => {
//         const card = e.target.closest(".card");
//         const game = gs.getGames().filter(game => game.id === Number(card.dataset.id))[0];
//         console.log(game);
//         openModal(game);
//     });
// });

gameGrid.addEventListener("click", e => {
    if(!e.target.closest(".edit-btn")) return;
    const card = e.target.closest(".card");
    const game = gs.getGames().filter(game => game.id === Number(card.dataset.id))[0];
    console.log(game);
    openModal(game);
})