import games from "./gamesData.js";
import gc from './gameClass.js';

const STORAGE_GAME_KEY = "games";

export function getGames(){
    // localStorage.removeItem(STORAGE_GAME_KEY);
    const saved = localStorage.getItem(STORAGE_GAME_KEY);
    let gamesData = saved ? JSON.parse(saved): null;
    if(!Array.isArray(gamesData)){
        gamesData = games;
        saveGames(gamesData);
    }
    return gamesData.map(game => new gc.Game(game));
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
        return game.id === id ? {...game, ...updateData} : game;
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