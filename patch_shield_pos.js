import fs from 'fs';
let code = fs.readFileSync('src/game/engine.ts', 'utf8');

// 1. Fix drawing position of shield (draw it around the center of the player, not above)
code = code.replace(
    /this\.ctx\.arc\(this\.player\.x, this\.player\.y - this\.player\.height \/ 2, this\.player\.width \* 0\.8, 0, Math\.PI \* 2\);/,
    `this.ctx.arc(this.player.x, this.player.y, this.player.width * 0.8, 0, Math.PI * 2);`
);

// 2. Add auto-restore timer to Player
code = code.replace(
    /hasShield: boolean = false;/,
    `hasShield: boolean = false;
    shieldRestoreTimer: number = 0;`
);

// 3. Update shieldRestoreTimer logic in Player's update
code = code.replace(
    /this\.time \+= dt;/,
    `this.time += dt;
        if (!this.hasShield) {
            this.shieldRestoreTimer += dt;
            if (this.shieldRestoreTimer >= 10) {
                this.hasShield = true;
                this.shieldRestoreTimer = 0;
            }
        }`
);

// 4. When shield breaks, reset the timer
code = code.replace(
    /this\.player\.hasShield = false;/g,
    `this.player.hasShield = false;
                            this.player.shieldRestoreTimer = 0;`
);

fs.writeFileSync('src/game/engine.ts', code);
