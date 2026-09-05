import fs from 'fs';
let code = fs.readFileSync('src/game/engine.ts', 'utf8');

// Add garbage collection for balloons falling off screen
const gcPatch = `        this.balloons.forEach(b => {
            if (this.player.magnetRadius > 0 && b.isCorrect && !b.popped) {
                const dx = this.player.x - b.x;
                const dy = this.player.y - b.y;
                const dist = Math.hypot(dx, dy);
                if (dist < this.player.magnetRadius) {
                    b.x += (dx / dist) * 150 * dt;
                    b.y += (dy / dist) * 150 * dt;
                }
            }
            b.update(balloonDt, this.logicalWidth);
        });

        // Garbage collection for falling objects
        this.balloons = this.balloons.filter(b => b.y < this.logicalHeight + 100 && !b.popped);`;
code = code.replace(/this\.balloons\.forEach\(b => \{[\s\S]*?b\.update\(balloonDt, this\.logicalWidth\);\n        \}\);/, gcPatch);

fs.writeFileSync('src/game/engine.ts', code);
