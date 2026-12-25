import gs from "./storage.js";

let games = gs.getGames();
const gameTabs = document.querySelector(".game-tabs");
let activeGame = null;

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
            ${game.gameLogo
                ? `<img alt="${game.title} logo" src="${game.gameLogo}" />`
                : `<span class="game-logo-fallback">${game.shortTitle}</span>`
            }
            </div>
            <span>${game.shortTitle}</span><small>${game.allPackagesLength}</small>
        </button>
        `;
        // console.log(game.allPrices);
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
        <p data-i18n="pricesDescription">
        Prices in USD · amounts in ${game.currency}. Popular packages also appear in the "Popular choices" row.
        </p>
    </div>
    <div class="head-actions">
        <button class="secondary-button add-package-btn">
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
        <span data-i18n="addPackage">Add package</span>
        </button>
    </div>
    `;
}

// build a select package type option
function buildSelectPackageType(packageId, pkgType, currentGame){
    const gamePackageType = currentGame.getAllPackagesType();
    const select = document.getElementById(packageId);
    select.innerHTML = "";
    gamePackageType.forEach(pt => {
        select.innerHTML += `
            <option value="${pt}" ${pt === pkgType ? "selected" : ""}>${pt}</option>
        `;
    });
    if(!pkgType){
        select.innerHTML += `<option value="__new__">+ Create new type</option>`;
    }
}

// build a table row
const tableBody = document.querySelector("#tableData tbody");
function createTableRow(pkg, currentGame){
    tableBody.innerHTML += `
    <tr data-code="${pkg.code}">
        <td class="input-img">
        <label for="img-${pkg.code}">
            <img src="${pkg.img}" alt="image's package" width="50px">
            <input type="file" id="img-${pkg.code}" accept="image/*" class="img-logo" hidden>
        </label>
        </td>
        <td><input class="amount" inputmode="numeric" placeholder="0" aria-label="Amount" value="${pkg.amount ? pkg.amount : ""}" /></td>
        <td><input class="bonus" inputmode="numeric" placeholder="—" aria-label="Bonus" value="${pkg.bonus}" /></td>
        <td>
        <div class="price-input">
            <span>$</span><input class="price" inputmode="decimal" placeholder="0.00" value="${pkg.price}" />
        </div>
        </td>
        <td>
            <select name="package-type" id="packageType-${pkg.code}" class="package-type">
                
            </select>
        </td>
        <td class="center check-box"><input type="checkbox" ${pkg.popular ? "checked" : ""} /></td>
        <td class="center">
        <button
            type="button"
            role="switch"
            aria-checked="true"
            aria-label="On sale"
            class="toggle ${pkg.onSale ? "on" : ""}"
        >
            <i></i>
        </button>
        </td>
        <td>
        <button class="icon-button small" aria-label="Delete package">
            <span class="material-symbols-outlined" style="font-size: 15px;">
              delete
            </span>
        </button>
        </td>
    </tr>
    `;
    buildSelectPackageType(`packageType-${pkg.code}`, pkg.packagesType, currentGame);
}

function ableBtn(btnId){
    const btn = document.getElementById(btnId);
    btn.disabled = false;
}

function disableBtn(btnId){
    document.getElementById(btnId).disabled = true;
}

let originalGameSnapshot = null;

// save game
function saveOriginalSnapshot(game) {
    originalGameSnapshot = JSON.stringify(game);
}

// detect changes
function checkGameChanges(game) {
    const hasChanges = JSON.stringify(game) !== originalGameSnapshot;

    document.getElementById("discardBtn").disabled = !hasChanges;
    document.getElementById("saveChangeBtn").disabled = !hasChanges;
}

//save game
function saveGame() {

    gs.updateGame(activeGame.id, activeGame);

    // Update original snapshot
    saveOriginalSnapshot(activeGame);

    // Disable buttons
    disableBtn("discardBtn");
    disableBtn("saveChangeBtn");
}

function discardGame() {
    const originalGame = JSON.parse(originalGameSnapshot);

    // Restore original game data
    const currentGame = gs.getGames().find(g => g.id === originalGame.id);
    // Update local game reference
    renderPage(originalGame.id);
}

function getImgBase64(file){
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
    });
}

function createTableData(currentGame){
    tableBody.innerHTML = "";
    const packages = currentGame.allPackages();
    packages.forEach(pkg => createTableRow(pkg, currentGame));
    // Change popular option
    document.querySelectorAll(".check-box").forEach(box => {
        box.addEventListener("change", e => {
            const pkgCode = e.target.closest("[data-code]")?.dataset.code;
            const pkg = currentGame.getPackage(pkgCode);
            currentGame.updatePackage(pkgCode, "popular", !pkg.popular);
            createTableData(currentGame);
            checkGameChanges(currentGame);
        });
    });
    // function for update package
    function updateInputPackage(className, attributeName){
        document.querySelectorAll(`.${className}`).forEach(input => {
            input.addEventListener("change", e => {
                const pkgCode = e.target.closest("[data-code]")?.dataset.code;
                let value = input.value;
                if(attributeName !== "packagesType")
                    value = Number(input.value);
                currentGame.updatePackage(pkgCode, attributeName, value);
                createTableData(currentGame);
                checkGameChanges(currentGame);
            });
        });
    }
    // Change package amount
    updateInputPackage("amount", "amount");
    // change bonus
    updateInputPackage("bonus", "bonus");
    // change price
    updateInputPackage("price", "price");
    // change package type
    updateInputPackage("package-type", "packagesType");
    // change on sale on the game
    document.querySelectorAll(".toggle").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const pkgCode = e.target.closest("[data-code]")?.dataset.code;
            const pkg = currentGame.getPackage(pkgCode);
            const newState = !pkg.onSale;
            currentGame.updatePackage(pkgCode, "onSale", newState);
            btn.classList.toggle("on");
            checkGameChanges(currentGame);
        });
    });
    // Click icon delete to delete that package from game
    document.querySelectorAll(".icon-button.small").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const pkgCode = e.target.closest("[data-code]")?.dataset.code;
            currentGame.removePackage(pkgCode);
            createTableData(currentGame);
            checkGameChanges(currentGame);
        });
    });
    // change img
    document.querySelectorAll(".img-logo").forEach(btn => {
        btn.addEventListener("change", async (e) => {
            const pkgCode = e.target.closest("[data-code]")?.dataset.code;
            const pkg = currentGame.getPackage(pkgCode);
            let gameLogo = null;
            if(btn.files.length > 0){
                gameLogo = await getImgBase64(btn.files[0]);
            }
            currentGame.updatePackage(pkg.code, "img", gameLogo);
            createTableData(currentGame);
            checkGameChanges(currentGame);
        });
    });
}


// work when user tab on tab
gameTabs.addEventListener("click", e => {
    const tab = e.target.closest("button");
    let gameId = null;
    if(tab) gameId = Number(tab.dataset.id);
    renderPage(gameId);
});

// check when click to go other page without save update
const stayBtn = document.getElementById("stayBtn");
const leaveBtn = document.getElementById("leaveBtn");
let pendingNavigation = null;

document.querySelectorAll(".admin-sidebar a[href]").forEach(link => {
    link.addEventListener("click", e => {
        if (!document.getElementById("saveChangeBtn").disabled) {
            e.preventDefault();
            pendingNavigation = link.href;
            confirmModal.showModal();
        }
    });
});

stayBtn.addEventListener("click", () => {
    confirmModal.close();
});

leaveBtn.addEventListener("click", () => {
    discardGame();
    confirmModal.close();
    if (pendingNavigation) location.href = pendingNavigation;
});

// Modal elements
const confirmModal = document.getElementById("confirmModal");
const addPackageModal = document.getElementById("addPackageModal");

// Open Add Package modal
cardHeader.addEventListener("click", e => {
    if (e.target.closest(".add-package-btn")) {
        buildSelectPackageType("newPackageType", null, activeGame);
        addPackageModal.showModal();
    }
});

// Close modal buttons
document.querySelectorAll("[data-close]").forEach(btn => {
    btn.addEventListener("click", () => {
        document.getElementById(btn.dataset.close).close();
    });
});

// Close when clicking outside modal
document.querySelectorAll(".admin-modal").forEach(modal => {
    modal.addEventListener("click", e => {
        if (e.target === modal) modal.close();
    });
});

const newPackageImg = document.getElementById("newPackageImg");
const packagePreview = document.getElementById("packagePreview");
const uploadPlaceholder = document.getElementById("uploadPlaceholder");

newPackageImg.addEventListener("change", async () => {
    const file = newPackageImg.files[0];

    if (!file) return;

    packagePreview.src = await getImgBase64(file);
    packagePreview.hidden = false;
    uploadPlaceholder.hidden = true;
});

const addPackageForm = document.getElementById("addPackageForm");

addPackageForm.addEventListener("submit", async e => {
    e.preventDefault();

    const currentGame = activeGame;

    const selectedType = newPackageType.value;
    const packagesType = selectedType === "__new__" ? customPackageType.value.trim() : selectedType;
    const code = packagesType;
    const amount = document.getElementById("newPackageAmount").value;
    const bonus = document.getElementById("newPackageBonus").value;
    const price = document.getElementById("newPackagePrice").value;
    const imageFile = newPackageImg.files[0];

    if (!code || !price || !packagesType) return;

    if (currentGame.getPackage(code)) {
        alert("This package code already exists.");
        return;
    }

    const img = imageFile ? await getImgBase64(imageFile) : "";

    const newPackage = {
        code,
        amount: amount === "" ? null : Number(amount),
        bonus: Number(bonus || 0),
        price: Number(price),
        packagesType,
        img,
        popular: document.getElementById("newPackagePopular").checked,
        onSale: document.getElementById("newPackageOnSale").checked
    };

    try {
        currentGame.addPackage(newPackage);
        console.log(currentGame);
        createTableData(currentGame);
        checkGameChanges(currentGame);

        addPackageModal.close();
        addPackageForm.reset();

        packagePreview.hidden = true;
        packagePreview.removeAttribute("src");
        uploadPlaceholder.hidden = false;

    } catch (error) {
        alert(error.message);
    }
});

// add new feature option for new package type
const newPackageType = document.getElementById("newPackageType");
const customPackageType = document.getElementById("customPackageType");

newPackageType.addEventListener("change", () => {
    const creatingNewType = newPackageType.value === "__new__";

    customPackageType.hidden = !creatingNewType;
    customPackageType.required = creatingNewType;

    if (creatingNewType) {
        customPackageType.focus();
    } else {
        customPackageType.value = "";
    }
});

function renderPage(gameId){
    games = gs.getGames();
    if (games.length === 0) {
        activeGame = null;
        gameTabs.innerHTML = "";
        cardHeader.innerHTML = "";
        tableBody.innerHTML = `<tr><td colspan="8" data-i18n="noGamesAvailable">No games available.</td></tr>`;
        saveOriginalSnapshot(null);
        disableBtn("discardBtn");
        disableBtn("saveChangeBtn");
        window.translatePage?.(document.documentElement.lang);
        return;
    }

    if (!games.some(game => game.id === gameId)) {
        gameId = games[0].id;
    }

    buildTabs(gameId);

    activeGame = getGame();

    saveOriginalSnapshot(activeGame);

    buildCardHeader();
    createTableData(activeGame);

    checkGameChanges(activeGame);
    window.translatePage?.(document.documentElement.lang);
}

renderPage(games[0]?.id ?? null);
document.getElementById("saveChangeBtn").addEventListener("click", saveGame);
document.getElementById("discardBtn").addEventListener("click", discardGame);