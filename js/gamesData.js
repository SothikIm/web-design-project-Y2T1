import Game from './gameClass.js';

const games = [
  new Game({
    id: 1,
    title: "Mobile Legend Bang Bang",
    shortTitle: "MLBB",
    gameColor: "#5b7cff",
    gameLogo: "./asset/mlbb_logo.jpg",
    currency: "diamonds",
    gamePackages: {
      diamonds: {
        86: 1.30,
        172: 3.00,
        257: 4.40,
        344: 5.90,
        429: 7.30,
        514: 8.70,
        706: 11.80,
        1412: 23.50
      },
      promo1: {
        "Weekly Diamond": 1.55,
        "Weekly Elite Pack": 0.85,
        "Twilight Pass": 7.85
      },
    },
    needServerId: true
  }),
  new Game({
    id: 2,
    title: "Magic Chess Go Go",
    shortTitle: "MCGG",
    gameColor: "#9965f4",
    gameLogo: "./asset/mcgg_logo.png",
    currency: "tokens",
    gamePackages: {
      diamonds: {
        44: 0.55,
        223: 3.26,
        336: 4.88,
        570: 8.14,
        1163: 16.30,
        2398: 32.60,
        6042: 81.49
      },
      passes: {
        "Weekly Pass": 1.69
      },
    },
    needServerId: true
  }),
  new Game({
    id: 3,
    title: "PUBG Mobile",
    shortTitle: "PUBG",
    gameColor: "#e69a2e",
    gameLogo: "./asset/pubg_logo.webp",
    currency: "UC",
    gamePackages: {
      uc: {
        60: 0.99,
        325: 4.99,
        660: 9.99,
        1800: 24.99,
        3850: 49.99,
        8100: 99.99
      },
      passes: {
        "Prime (1 month)": 0.99,
        "Prime Plus (1 month)": 9.99
      },
    }
  }),
];

export default games;