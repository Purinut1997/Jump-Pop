import fs from 'fs';
let code = fs.readFileSync('src/game/engine.ts', 'utf8');

// 1. Remove incorrect logic from Hazard.update
code = code.replace(
    /this\.time \+= dt;\s*if \(!this\.hasShield\) \{\s*this\.shieldRestoreTimer \+= dt;\s*if \(this\.shieldRestoreTimer >= 10\) \{\s*this\.hasShield = true;\s*this\.shieldRestoreTimer = 0;\s*\}\s*\}\s*if \(this\.invincibleTimer > 0\) \{\s*this\.invincibleTimer -= dt;\s*\}/,
    `this.time += dt;`
);

// 2. Add logic to Player.update
code = code.replace(
    /this\.time \+= dt;\s*\/\/ Horizontal movement/,
    `this.time += dt;
        if (!this.hasShield) {
            this.shieldRestoreTimer += dt;
            if (this.shieldRestoreTimer >= 10) {
                this.hasShield = true;
                this.shieldRestoreTimer = 0;
            }
        }
        if (this.invincibleTimer > 0) {
            this.invincibleTimer -= dt;
        }
        
        // Horizontal movement`
);

// 3. Remove the bad collision skip
code = code.replace(
    /const pBounds = this\.player\.getBounds\(\);\s*if \(this\.player\.invincibleTimer > 0\) return; \/\/ Skip all collisions while invincible/,
    `const pBounds = this.player.getBounds();`
);

// 4. In collision loop, ignore bombs and wrong answers if invincible
// Find bomb logic: if (b.isBomb) {
code = code.replace(
    /if \(b\.isBomb\) \{/,
    `if (b.isBomb) {
                        if (this.player.invincibleTimer > 0) break; // Invincible to bombs`
);

// Find wrong answer logic: } else { \n playWrongSound();
code = code.replace(
    /\} else \{\s*playWrongSound\(\);/g,
    `} else {
                        if (this.player.invincibleTimer > 0) break; // Invincible to wrong answers
                        playWrongSound();`
);

// Find hazard logic:
code = code.replace(
    /if \(dx < \(pBounds\.width \/ 2 \+ h\.radius \* 0\.8\) &&\s*dy < \(pBounds\.height \/ 2 \+ h\.radius \* 0\.8\)\) \{/,
    `if (dx < (pBounds.width / 2 + h.radius * 0.8) && 
                dy < (pBounds.height / 2 + h.radius * 0.8)) {
                if (this.player.invincibleTimer > 0) continue; // Invincible to hazards`
);

fs.writeFileSync('src/game/engine.ts', code);
