import fs from 'fs';
let code = fs.readFileSync('src/game/engine.ts', 'utf8');

code = code.replace(
    /if \(this\.isBonusStage\) \{\s*this\.state\.score \+= 1;\s*this\.floatingTexts\.push\(new FloatingText\(b\.x, b\.y, '\+1 🪙', '#FBBF24'\)\);\s*this\.createExplosion\(b\.x, b\.y, '#FBBF24'\);\s*\}/,
    `if (this.isBonusStage) {
                                this.state.score += 1;
                                this.state.onScoreChange?.(this.state.score);
                                this.floatingTexts.push(new FloatingText(b.x, b.y, '+1 🪙', '#FBBF24'));
                                this.createExplosion(b.x, b.y, '#FBBF24');
                            }`
);

fs.writeFileSync('src/game/engine.ts', code);
