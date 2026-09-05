import fs from 'fs';
let code = fs.readFileSync('src/game/engine.ts', 'utf8');

// 1. Give shield after bonus ends
code = code.replace(
    /this\.isBonusStage = false;\s*this\.questionsAnswered\+\+; \/\/ Skip to next logic/,
    `this.isBonusStage = false;
                this.questionsAnswered++; // Skip to next logic
                this.player.hasShield = true; // Give shield to prevent falling into bad balloons`
);

// 2. Give shield after boss ends
code = code.replace(
    /this\.bossActive = false;\s*this\.floatingTexts\.push\(new FloatingText\(this\.logicalWidth\/2, 200, 'BOSS DEFEATED! \+500 🪙', '#FBBF24'\)\);\s*this\.state\.score \+= 500;/,
    `this.bossActive = false;
                                this.floatingTexts.push(new FloatingText(this.logicalWidth/2, 200, 'BOSS DEFEATED! +500 🪙', '#FBBF24'));
                                this.state.score += 500;
                                this.player.hasShield = true;`
);

// 3. Make wrong answer respect shield
code = code.replace(
    /\} else \{\s*playWrongSound\(\);\s*this\.state\.combo = 0;\s*this\.state\.onComboChange\?\.\(this\.state\.combo\);\s*this\.floatingTexts\.push\(new FloatingText\(b\.x, b\.y, 'Miss!', '#EF4444'\)\);\s*this\.state\.lives -= 1;\s*this\.state\.onLivesChange\?\.\(this\.state\.lives\);\s*if \(this\.state\.lives <= 0\) \{\s*toggleBGM\(false\);\s*this\.state\.gameOver = true;\s*this\.state\.onGameOver\?\.\(this\.state\.score\);\s*\}/,
    `} else {
                        playWrongSound();
                        this.state.combo = 0;
                        this.state.onComboChange?.(this.state.combo);
                        
                        if (this.player.hasShield) {
                            this.floatingTexts.push(new FloatingText(b.x, b.y, 'SHIELD BROKEN!', '#3B82F6'));
                            this.player.hasShield = false;
                        } else {
                            this.floatingTexts.push(new FloatingText(b.x, b.y, 'Miss!', '#EF4444'));
                            this.state.lives -= 1;
                            this.state.onLivesChange?.(this.state.lives);
                            if (this.state.lives <= 0) {
                                toggleBGM(false);
                                this.state.gameOver = true;
                                this.state.onGameOver?.(this.state.score);
                            }
                        }`
);

fs.writeFileSync('src/game/engine.ts', code);
