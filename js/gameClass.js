// Game.js
export default class Game {
  static gameCount = 0;
  constructor({ id=null, title, shortTitle, gameColor, gameLogo, currency, gamePackages=null, needServerId=false ,khmerTitle=null, action=true }) {
    this.id = id || Game.gameCount + 1;
    Game.gameCount = Math.max(Game.gameCount, this.id);
    this.title = title;
    this.shortTitle = shortTitle;
    this.gameColor = gameColor;
    this.gameLogo = gameLogo;
    this.currency = currency;
    this.gamePackages = gamePackages ? gamePackages : {};
    this.needServerId = needServerId;
    this.khmerTitle = khmerTitle;
    this.action = action;
  }

  get allPrices(){
    return Object.values(this.gamePackages).flatMap(Object.values);
  }

  get minPrice() {
    if(this.allPrices.length === 0) return 0;
    return Math.min(...this.allPrices);
  }

  get maxPrice() {
    if(this.allPrices.length === 0) return 0;
    return Math.max(...this.allPrices);
  }
  get allPackages(){
    return this.allPrices.length;
  }
  numberOfGame() {
    return Game.gameCount;
  }
}