import fs from 'fs';
let code = fs.readFileSync('src/game/engine.ts', 'utf8');

code = code.replace(
    /this\.state\.gameOver = true;\s*this\.state\.onGameOver\?\.(\(this\.state\.score\));/g,
    `this.state.gameOver = true;
                                this.state.onGameOver?.$1;
                                return; // Stop processing further to prevent multiple Game Overs`
);

fs.writeFileSync('src/game/engine.ts', code);
