import fs from 'fs';
let code = fs.readFileSync('src/game/engine.ts', 'utf8');

// 1. Add theme and activeBuff fields
code = code.replace('difficulty: string;', 'difficulty: string;\n    theme: string;\n    activeBuff: string;');

// 2. Modify constructor signature and initialization
code = code.replace(
    /constructor\(canvas: HTMLCanvasElement, character: string, difficulty: string, category: string, state: GameEngineState\) \{/,
    `constructor(canvas: HTMLCanvasElement, character: string, difficulty: string, category: string, state: GameEngineState, activeBuff: string = 'none', theme: string = 'default') {`
);

code = code.replace(
    /this\.difficulty = difficulty;\s*this\.category = category;/,
    `this.difficulty = difficulty;\n        this.category = category;\n        this.activeBuff = activeBuff;\n        this.theme = theme;`
);

// 3. Apply activeBuff logic right after `this.player = new Player(...)`
code = code.replace(
    /this\.player = new Player\(canvas\.width \/ 2, this\.floorY, character\);/,
    `this.player = new Player(canvas.width / 2, this.floorY, character);
        
        // Apply Buffs
        if (this.activeBuff === 'shield') {
            this.player.hasShield = true;
        }
        if (this.activeBuff === 'heart') {
            this.state.lives = 6;
            this.state.onLivesChange?.(6);
        }`
);

// 4. Also increase bonusTimer in setQuestion if buff is active
code = code.replace(
    /this\.bonusTimer = 10;/,
    `this.bonusTimer = this.activeBuff === 'bonus_time' ? 15 : 10;`
);

// 5. Update Hazards to respect theme
code = code.replace(
    /const emoji = Math\.random\(\) > 0\.5 \? '🦅' : '🦇';/,
    `let emoji = Math.random() > 0.5 ? '🦅' : '🦇';
            if (this.theme === 'space') emoji = Math.random() > 0.5 ? '☄️' : '🛸';
            if (this.theme === 'forest') emoji = Math.random() > 0.5 ? '🦇' : '🕷️';`
);

// 6. Draw background depending on theme (around line 986)
// Find "const score = this.state.score;" and the gradient stuff
code = code.replace(
    /const score = this\.state\.score;[\s\S]*?this\.ctx\.fillRect\(0, 0, this\.logicalWidth, this\.logicalHeight\);/,
    `const score = this.state.score;
        let grad = this.ctx.createLinearGradient(0, 0, 0, this.logicalHeight);
        
        if (this.theme === 'space') {
            grad.addColorStop(0, '#0F172A');
            grad.addColorStop(1, '#1E1B4B');
            this.ctx.fillStyle = grad;
            this.ctx.fillRect(0, 0, this.logicalWidth, this.logicalHeight);
            // Draw simple stars
            this.ctx.fillStyle = 'white';
            for(let i=0; i<30; i++) {
                this.ctx.fillRect((Math.sin(i*123) * this.logicalWidth + this.logicalWidth)%this.logicalWidth, (Math.cos(i*321) * this.logicalHeight + this.logicalHeight)%this.logicalHeight, 2, 2);
            }
        } else if (this.theme === 'forest') {
            grad.addColorStop(0, '#064E3B');
            grad.addColorStop(1, '#022C22');
            this.ctx.fillStyle = grad;
            this.ctx.fillRect(0, 0, this.logicalWidth, this.logicalHeight);
        } else {
            if (score < 500) {
                grad.addColorStop(0, '#38BDF8');
                grad.addColorStop(1, '#BAE6FD');
            } else if (score < 1000) {
                grad.addColorStop(0, '#F59E0B');
                grad.addColorStop(1, '#FDE68A');
            } else {
                grad.addColorStop(0, '#312E81');
                grad.addColorStop(1, '#4F46E5');
            }
            this.ctx.fillStyle = grad;
            this.ctx.fillRect(0, 0, this.logicalWidth, this.logicalHeight);
        }`
);

// 7. Draw ground depending on theme
code = code.replace(
    /let groundTop = '#22C55E';[\s\S]*?groundHigh = 'rgba\(251, 146, 60, 0\.2\)';\s*\}/,
    `let groundTop = '#22C55E';
        let groundBase = '#16A34A';
        let groundHigh = 'rgba(255,255,255,0.2)';

        if (this.theme === 'space') {
            groundTop = '#475569';
            groundBase = '#334155';
        } else if (this.theme === 'forest') {
            groundTop = '#065F46';
            groundBase = '#064E3B';
        } else {
            if (score >= 1000) {
                groundTop = '#064E3B';
                groundBase = '#065F46';
                groundHigh = 'rgba(16, 185, 129, 0.2)';
            } else if (score >= 500) {
                groundTop = '#047857';
                groundBase = '#059669';
                groundHigh = 'rgba(251, 146, 60, 0.2)';
            }
        }`
);

// 8. Add revive method
code = code.replace(
    /start\(\) \{/,
    `revive() {
        this.state.gameOver = false;
        this.state.lives = 3;
        this.state.onLivesChange?.(3);
        this.player.invincibleTimer = 3;
        this.player.hasShield = true;
        this.balloons = [];
        this.hazards = [];
        this.questionTimer = this.maxQuestionTimer;
        this.lastTime = performance.now();
        this.state.onQuestionNeed?.();
        this.loop(this.lastTime);
    }
    
    start() {`
);

fs.writeFileSync('src/game/engine.ts', code);
