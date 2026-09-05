import fs from 'fs';
let code = fs.readFileSync('src/game/engine.ts', 'utf8');

// 1. Add lastBonusCombo
code = code.replace(/questionTimer: number = 0;/, `questionTimer: number = 0;
    lastBonusCombo: number = 0;`);

// 2. Change the if condition for Bonus Stage
code = code.replace(/if \(this\.state\.combo > 0 && this\.state\.combo % 10 === 0 && !this\.isBonusStage && !this\.bossActive\) \{/,
    `if (this.state.combo > 0 && this.state.combo % 10 === 0 && !this.isBonusStage && !this.bossActive && this.state.combo !== this.lastBonusCombo) {
            this.lastBonusCombo = this.state.combo;`);
            
fs.writeFileSync('src/game/engine.ts', code);
