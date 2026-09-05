import fs from 'fs';
let code = fs.readFileSync('src/game/engine.ts', 'utf8');

// Reset lastBonusCombo when combo is reset
code = code.replace(/this\.state\.combo = 0;/g, `this.state.combo = 0;\n                        this.lastBonusCombo = 0;`);

// Make magnet attract falling coins too
code = code.replace(/if \(this\.player\.magnetRadius > 0 && b\.isCorrect && !b\.popped\) \{/g, `if (this.player.magnetRadius > 0 && (b.isCorrect || (b as any).isFallingCoin) && !b.popped) {`);

// Make dog visually show a magnet aura, unicorn show wings, dragon show fire? Or maybe just add some visual text for the powers so user knows they work!
// Let's add simple visual text on double jump!
code = code.replace(
    /this\.isJumping = true;\s*this\.hasPoppedThisJump = false;/g,
    `this.isJumping = true;
            this.hasPoppedThisJump = false;
            
            if (this.maxJumps > 1 && this.jumpsLeft < this.maxJumps - 1) {
                // Showing double jump effect
                this.scaleX = 0.5;
                this.scaleY = 1.5;
            }`
);

fs.writeFileSync('src/game/engine.ts', code);
