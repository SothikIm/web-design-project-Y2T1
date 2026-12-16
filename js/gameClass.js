// Game.js
export default class Game {
  constructor({ id, title, shortTitle, gameColor, gameLogo, currency, gamePackages, needServerId=false ,khmerTitle=null }) {
    this.id = id;
    this.title = title;
    this.shortTitle = shortTitle;
    this.gameColor = gameColor;
    this.gameLogo = gameLogo;
    this.currency = currency;
    this.gamePackages = gamePackages;
    this.needServerId = needServerId;
    this.khmerTitle = khmerTitle;
  }

  get allPrices(){
    return Object.values(this.gamePackages).flatMap(Object.values);
  }

  get minPrice() {
    return Math.min(...this.allPrices);
  }

  get maxPrice() {
    return Math.max(...this.allPrices);
  }
  get allPackages(){
    return this.allPrices.length;
  }
}