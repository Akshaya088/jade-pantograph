import { Game } from "./game.js";

const canvas = document.querySelector("#game-canvas");
const status = document.querySelector("#game-status");

if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error("Jade Pantograph requires a canvas element with id 'game-canvas'.");
}

const game = new Game(canvas, (message) => {
  status.textContent = message;
});

game.start();
