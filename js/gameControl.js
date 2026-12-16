import gs from "./storage.js";

const gameGrid = document.getElementById("gameGrid"); 

const games = gs.getGames();

games.forEach(game => {
    gameGrid.innerHTML += `
    <article class="card admin-game" style="--game: #5b7cff" data-id="${game.id}">
        <div class="admin-game-top">
        <div class="game-logo game-logo-mlbb" style="--game: ${game.gameColor}">
            <img
            alt="Mobile Legends: Bang Bang logo"
            src="${game.gameLogo}"
            />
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
});

const primaryBtn = document.querySelector(".primary-button");
const modalGame = document.getElementById("modal-game");
const modalClose = document.querySelector(".modal-close");
modalClose.addEventListener("click", closeModal);
const cancelBtn = document.getElementById("cancelBtn");
cancelBtn.addEventListener("click", closeModal);
const editBtn = document.querySelectorAll(".edit-btn");
editBtn.forEach(btn => {
    btn.addEventListener("click", (e) => {
        const card = e.target.closest(".card");
        if(!card)
            return;
        const game = games.filter(g => g.id === Number(card.dataset.id))[0];
        if(!game) return;
        openModal(game);
    });
});
function openModal(game){
    if(game != null){
        document.querySelector(".modal-card h2").textContent = `Edit ${game.shortTitle}`;
        document.querySelector(".modal-sub").textContent = "Changes show in the store right away.";
        document.getElementById("gameModalLogo").innerHTML = `<img src="${game.gameLogo}" alt="${game.shortTitle}'s logo">`;
        document.getElementById("shortName").value = game.shortTitle;
        document.getElementById("englishTitle").value = game.title;
        document.getElementById("khmerTitle").value = game.khmerTitle ? game.khmerTitle : "";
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
    }else{
        document.querySelector(".modal-card h2").textContent = `Add a game`;
        document.querySelector(".modal-sub").textContent = "Add the game, then set up its packages and prices.";
        document.getElementById("gameModalLogo").innerHTML = `<span class="game-logo-fallback">NE</span>`;
        document.getElementById("shortName").value = "";
        document.getElementById("englishTitle").value = "";
        document.getElementById("khmerTitle").value = "";
        const pickColor = document.getElementById("pickColor");
        pickColor.value = "#6255e7";
        const pickColorValue = document.getElementById("pickColorValue");
        pickColorValue.textContent = "#6255e7";
        pickColor.addEventListener("input", () => {
            pickColorValue.textContent = pickColor.value;
        });
        const checkServerId = document.getElementById("checkServerId");
        checkServerId.checked = false;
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