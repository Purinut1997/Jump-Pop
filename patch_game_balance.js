import fs from 'fs';
let code = fs.readFileSync('src/game/engine.ts', 'utf8');

// 1. Change Bonus Time Coin Value from 10 to 1
code = code.replace(
    /this\.state\.score \+= 10;\s*this\.floatingTexts\.push\(new FloatingText\(b\.x, b\.y, '\+10 🪙', '#FBBF24'\)\);/g,
    `this.state.score += 1;
                                this.floatingTexts.push(new FloatingText(b.x, b.y, '+1 🪙', '#FBBF24'));`
);

// 2. Change Bonus Time Trigger to Combo x 10
code = code.replace(
    /if \(this\.questionsAnswered > 0 && this\.questionsAnswered % 5 === 0 && !this\.isBonusStage && !this\.bossActive\) \{\s*\/\/ Trigger Bonus Stage every 5 questions/g,
    `if (this.state.combo > 0 && this.state.combo % 10 === 0 && !this.isBonusStage && !this.bossActive) {
            // Trigger Bonus Stage at Combo x10`
);

// 3. Nerf Boss: Reduce speed and bomb frequency
code = code.replace(
    /this\.bossX = this\.logicalWidth\/2 \+ Math\.sin\(this\.bossTime \* 2\) \* \(this\.logicalWidth\/3\);\s*this\.bossY = 120 \+ Math\.sin\(this\.bossTime \* 5\) \* 20;\s*\/\/ Boss throws bombs\s*if \(Math\.random\(\) < 0\.02 \* \(this\.difficulty === 'hard' \? 2 : 1\)\) \{/g,
    `this.bossX = this.logicalWidth/2 + Math.sin(this.bossTime * 0.8) * (this.logicalWidth/3);
            this.bossY = 120 + Math.sin(this.bossTime * 2) * 20;
            
            // Boss throws bombs
            if (Math.random() < 0.005 * (this.difficulty === 'hard' ? 1.5 : 1)) {`
);

fs.writeFileSync('src/game/engine.ts', code);
