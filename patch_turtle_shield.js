import fs from 'fs';
let code = fs.readFileSync('src/game/engine.ts', 'utf8');

code = code.replace(
    /if \(!this\.hasShield\) \{\s*this\.shieldRestoreTimer \+= dt;\s*if \(this\.shieldRestoreTimer >= 10\) \{\s*this\.hasShield = true;\s*this\.shieldRestoreTimer = 0;\s*\}\s*\}/,
    `if (!this.hasShield && this.emoji === '🐢') {
            this.shieldRestoreTimer += dt;
            if (this.shieldRestoreTimer >= 10) {
                this.hasShield = true;
                this.shieldRestoreTimer = 0;
            }
        }`
);

fs.writeFileSync('src/game/engine.ts', code);
