import fs from 'fs';

// 1. Fix App.tsx (Negative coins bug)
let appCode = fs.readFileSync('src/App.tsx', 'utf8');
appCode = appCode.replace(
    /if \(!hasRevived && totalCoins \+ coins >= REVIVE_PRICE\) \{/,
    `if (!hasRevived && totalCoins >= REVIVE_PRICE) {`
);
fs.writeFileSync('src/App.tsx', appCode);

// 2. Fix GameCanvas.tsx (Heart render crash)
let canvasCode = fs.readFileSync('src/components/GameCanvas.tsx', 'utf8');
canvasCode = canvasCode.replace(
    /\{'🤍'\.repeat\(5 - lives\)\}/,
    `{'🤍'.repeat(Math.max(0, 5 - lives))}`
);
fs.writeFileSync('src/components/GameCanvas.tsx', canvasCode);

// 3. Fix engine.ts (Double loop and question spawn on revive)
let engineCode = fs.readFileSync('src/game/engine.ts', 'utf8');
engineCode = engineCode.replace(
    /this\.state\.onQuestionNeed\?\.\(\);\s*this\.loop\(this\.lastTime\);/,
    `if (!this.isBonusStage && !this.bossActive) {
            this.state.onQuestionNeed?.();
        }`
);
fs.writeFileSync('src/game/engine.ts', engineCode);
