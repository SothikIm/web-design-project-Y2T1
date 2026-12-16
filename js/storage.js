import games from "./gamesData.js";
import Game from './gameClass.js';

const STORAGE_GAME_KEY = "games";

export function getGames(){
    const saveGames = localStorage.getItem(STORAGE_GAME_KEY);

    if(saveGames === null){
        localStorage.setItem(STORAGE_GAME_KEY, JSON.stringify(games));
        return games;
    }

    return JSON.parse(saveGames).map(game => new Game(game));
}

export function saveGames(games){
    localStorage.setItem(STORAGE_GAME_KEY, JSON.stringify(games));
}

export function addGame(game){
    const games = getGames();
    games.push(game);
    saveGames(games);
}

export function updateGame(id, updateData){
    const games = getGames();
    const updateGame = games.map(game => {
        game.id === id ? {...game, ...updateData} : game
    });
    saveGames(updateGame);
}

export function deleteGame(id){
    const games = getGames();
    const updateGame = games.filter(game => {
        return game.id !== id
    });
    saveGames(updateGame);
}

export default {getGames, saveGames, addGame, updateGame, deleteGame};