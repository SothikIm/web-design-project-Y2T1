// Game.js
class Game {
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

  get allPrices() {
    return Object.values(this.gamePackages)
      .flatMap(category => Object.values(category).map(pkg => pkg.price));
  }

  get minPrice() {
    if(this.allPrices.length === 0) return 0;
    return Math.min(...this.allPrices);
  }

  get maxPrice() {
    if(this.allPrices.length === 0) return 0;
    return Math.max(...this.allPrices);
  }
  get allPackagesLength(){
    return this.allPrices.length;
  }
  getAllPackagesType(){
    return Object.keys(this.gamePackages);
  }
  allPackages(){
    return Object.values(this.gamePackages).flatMap((value) => {
      if (value instanceof Packages){
        return [value];
      }
      return Object.values(value);
    });
  }
  numberOfGame() {
    return Game.gameCount;
  }
}

class Packages{
  constructor({code ,price, packagesType, img, onSale = true, popular = false}){
    this.code = code;
    this.price = price;
    this.packagesType = packagesType;
    this.img = img;
    this.onSale = onSale;
    this.popular = popular;
  }
}

export default {Game, Packages}