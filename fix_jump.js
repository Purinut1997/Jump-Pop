import fs from 'fs';
let code = fs.readFileSync('src/game/engine.ts', 'utf8');

code = code.replace(
    /handleTouchEnd\(e: TouchEvent \| MouseEvent\) \{/,
    `handleTouchEnd(e: TouchEvent | MouseEvent) {
        if (this.touchStartX !== null && this.touchCurrentX !== null && this.touchStartY !== null && this.touchCurrentY !== null) {
            const dx = Math.abs(this.touchCurrentX - this.touchStartX);
            const dy = Math.abs(this.touchCurrentY - this.touchStartY);
            if (dx < 10 && dy < 10) {
                this.triggerJump(); // Tap to jump
            }
        }`
);

fs.writeFileSync('src/game/engine.ts', code);
