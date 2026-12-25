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
    this.needServerId = needServerId;
    this.khmerTitle = khmerTitle;
    this.action = action;
    this.gamePackages = Object.keys(gamePackages || {}).length === 0
      ? {}
      : Object.fromEntries(Object.entries(gamePackages).map(([key, value]) => {
          if (value && value.code !== undefined) {
            return [key, new Packages(value)];
          }

          return [key, Object.fromEntries(
            Object.entries(value || {}).map(([pkgKey, pkg]) => {
              return [pkgKey, new Packages(pkg)];
            })
          )];
        }));
      }

  get allPrices() {
    return Object.values(this.gamePackages).flatMap(value => {
      if(value instanceof Packages){
        return value.price;
      }
      return Object.values(value).filter(pkg => pkg instanceof Packages).map(pkg => pkg.price);
    });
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
    return Object.keys(this.gamePackages).map(pt => pt === "currency" ? this.currency : pt);
  }
  allPackages(){
    return Object.values(this.gamePackages).flatMap((value) => {
      if (value instanceof Packages){
        return [value];
      }
      return Object.values(value).filter(pkg => pkg instanceof Packages);
    });
  }
  numberOfGame() {
    return Game.gameCount;
  }
  getPackage(pkgCode){
    return this.allPackages().filter(pkg => pkg.code === pkgCode)[0];
  }
  removePackage(pkgCode){
    Object.entries(this.gamePackages).forEach(([key, value]) => {
      if(value instanceof Packages){
        if(value.code === pkgCode)
          delete this.gamePackages[key];
      }else{
        Object.entries(value).forEach(([pkgKey, pkg]) => {
          if(pkg.code === pkgCode){
            delete this.gamePackages[key][pkgKey];
          }
        });
      }
    });
  }
  updatePackage(pkgCode, pkgAttribute, updateValue){
    const pkg = this.allPackages().find(pkg => pkg.code === pkgCode);
    if(!pkg) return false;
    pkg[pkgAttribute] = updateValue;
    return true;
  }
  addPackage(data) {
    if (this.getPackage(data.code)) {
        throw new Error("Package code already exists.");
    }

    const newPackage = new Packages(data);

    if (data.packagesType === this.currency) {
        if (!this.gamePackages.currency) {
            this.gamePackages.currency = {};
        }
        this.gamePackages.currency[data.code] = newPackage;
    } else {
        this.gamePackages[data.code] = newPackage;
    }
  }
}

class Packages{
  constructor({code, amount=null ,price, packagesType, img, onSale = true, popular = false, bonus=0}){
    this.code = code;
    this.amount = amount;
    this.price = price;
    this.packagesType = packagesType;
    this.img = img;
    this.onSale = onSale;
    this.popular = popular;
    this.bonus = bonus;
  }
}

export default {Game, Packages}