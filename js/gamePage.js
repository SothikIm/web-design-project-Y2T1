import { getGames } from "./storage.js";

const params = new URLSearchParams(window.location.search);
const gameId = Number(params.get("id"));
const game = getGames().find(g => g.id === gameId );

// Modify your code here
if(game){
  document.getElementById("gameId").textContent = game.id;
  document.getElementById("gameTitle").textContent = game.title;
  document.getElementById("gameShortTitle").textContent = game.shortTitle;
}else{
  document.querySelector(".container").innerHTML += "<p> Game not found. </p>";
}