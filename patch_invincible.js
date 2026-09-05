import fs from 'fs';
let code = fs.readFileSync('src/game/engine.ts', 'utf8');

// 1. Add invincibleTimer to Player
code = code.replace(
    /hasShield: boolean = false;/,
    `hasShield: boolean = false;
    invincibleTimer: number = 0;`
);

// 2. Update player logic to count down invincibleTimer
code = code.replace(
    /this\.time \+= dt;/,
    `this.time += dt;
        if (this.invincibleTimer > 0) {
            this.invincibleTimer -= dt;
        }`
);

// 3. Make player flash when invincible
code = code.replace(
    /let currentScaleX = this\.scaleX;/,
    `let currentScaleX = this.scaleX;
        if (this.invincibleTimer > 0 && Math.floor(this.time * 10) % 2 === 0) {
            return; // Skip drawing to blink
        }`
);

// 4. Set invincibleTimer instead of hasShield when bonus or boss ends
code = code.replace(
    /this\.player\.hasShield = true; \/\/ Give shield to prevent falling into bad balloons/g,
    `this.player.invincibleTimer = 2; // Invincible for 2 seconds`
);
code = code.replace(
    /this\.state\.score \+= 500;\s*this\.player\.hasShield = true;/g,
    `this.state.score += 500;
                                this.player.invincibleTimer = 2;`
);

// 5. Make collisions ignore if invincibleTimer > 0
code = code.replace(
    /const pBounds = this\.player\.getBounds\(\);/g,
    `const pBounds = this.player.getBounds();
        if (this.player.invincibleTimer > 0) return; // Skip all collisions while invincible`
);

fs.writeFileSync('src/game/engine.ts', code);
