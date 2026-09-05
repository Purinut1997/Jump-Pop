import fs from 'fs';
let code = fs.readFileSync('src/game/engine.ts', 'utf8');

// Add properties to GameEngine
code = code.replace(/questionTimer: number = 0;/, `questionTimer: number = 0;
    questionsAnswered: number = 0;
    isBonusStage: boolean = false;
    bonusTimer: number = 0;
    bossActive: boolean = false;
    bossHp: number = 0;
    bossMaxHp: number = 3;
    bossX: number = 0;
    bossY: number = 100;
    bossTime: number = 0;`);

// In setQuestion, handle Boss and Bonus Stage
const setQuestionOld = `setQuestion(correctText: string, wrongTexts: string[]) {
        this.balloons = [];
        this.questionTimer = this.maxQuestionTimer; // Reset timer for new question
        
        // Ensure exactly 3 balloons (1 correct, 2 wrong)`;

const setQuestionNew = `setQuestion(correctText: string, wrongTexts: string[]) {
        this.balloons = [];
        this.questionTimer = this.maxQuestionTimer;
        
        if (this.questionsAnswered > 0 && this.questionsAnswered % 5 === 0 && !this.isBonusStage && !this.bossActive) {
            // Trigger Bonus Stage every 5 questions
            this.isBonusStage = true;
            this.bonusTimer = 10;
            toggleBGM(true); // Maybe a different track, but keep it simple
            for(let i = 0; i < 20; i++) {
                const bx = Math.random() * (this.logicalWidth - 50) + 25;
                const by = -Math.random() * 1000 - 100;
                this.balloons.push(new Balloon(bx, by, (Math.random()-0.5)*50, '🪙', false, 'gold', 30));
            }
            return;
        }

        if (this.questionsAnswered > 0 && this.questionsAnswered % 7 === 0 && !this.isBonusStage && !this.bossActive) {
            // Trigger Boss Stage every 7 questions
            this.bossActive = true;
            this.bossHp = this.bossMaxHp;
            this.bossX = this.logicalWidth / 2;
        }

        // Normal question logic`;
code = code.replace(setQuestionOld, setQuestionNew);


// Inside checkCollisions -> b.isCorrect
const correctOld = `if (b.isCorrect) {
                        playPopSound();`;
const correctNew = `if (b.isCorrect) {
                        playPopSound();
                        
                        if (this.bossActive) {
                            this.bossHp -= 1;
                            this.createExplosion(this.bossX, this.bossY, '#EF4444');
                            this.floatingTexts.push(new FloatingText(this.bossX, this.bossY, 'BOSS HIT! 💥', '#EF4444'));
                            if (this.bossHp <= 0) {
                                this.bossActive = false;
                                this.floatingTexts.push(new FloatingText(this.logicalWidth/2, 200, 'BOSS DEFEATED! +500 🪙', '#FBBF24'));
                                this.state.score += 500;
                            }
                        }
                        
                        this.questionsAnswered++;`;
code = code.replace(correctOld, correctNew);

// Bonus stage balloons popping (they are 'gold' type but not isCorrect)
const powerupGoldOld = `if (b.powerupType === 'gold') {
                            if (this.state.lives < 5 && Math.random() > 0.5) {`;
const powerupGoldNew = `if (b.powerupType === 'gold') {
                            if (this.isBonusStage) {
                                this.state.score += 10;
                                this.floatingTexts.push(new FloatingText(b.x, b.y, '+10 🪙', '#FBBF24'));
                                this.createExplosion(b.x, b.y, '#FBBF24');
                            } else if (this.state.lives < 5 && Math.random() > 0.5) {`;
code = code.replace(powerupGoldOld, powerupGoldNew);

// In Update loop, handle bonus timer and boss movement
const updateLoopOld = `// Spawn Hazard over time?
        if (this.difficulty === 'hard' && Math.random() < 0.005) {`;
const updateLoopNew = `// Bonus Stage logic
        if (this.isBonusStage) {
            this.bonusTimer -= dt;
            if (this.bonusTimer <= 0) {
                this.isBonusStage = false;
                this.questionsAnswered++; // Skip to next logic
                this.state.onQuestionNeed?.();
            } else {
                // Keep spawning coins
                if (Math.random() < 0.1) {
                    this.balloons.push(new Balloon(Math.random() * this.logicalWidth, -50, (Math.random()-0.5)*50, '🪙', false, 'gold', 30));
                }
            }
        }

        // Boss logic
        if (this.bossActive) {
            this.bossTime += dt;
            this.bossX = this.logicalWidth/2 + Math.sin(this.bossTime * 2) * (this.logicalWidth/3);
            this.bossY = 120 + Math.sin(this.bossTime * 5) * 20;
            
            // Boss throws bombs
            if (Math.random() < 0.02 * (this.difficulty === 'hard' ? 2 : 1)) {
                this.balloons.push(new Balloon(this.bossX, this.bossY, (Math.random()-0.5)*150, '💣', false, 'none', 30, true));
            }
        }

        // Spawn Hazard over time?
        if (this.difficulty === 'hard' && Math.random() < 0.005) {`;
code = code.replace(updateLoopOld, updateLoopNew);

// Draw Boss
const drawOld = `this.player.draw(this.ctx);`;
const drawNew = `
        if (this.bossActive) {
            this.ctx.font = '80px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText('👾', this.bossX, this.bossY);
            
            // Health bar
            this.ctx.fillStyle = '#EF4444';
            this.ctx.fillRect(this.bossX - 50, this.bossY - 60, 100 * (this.bossHp / this.bossMaxHp), 10);
            this.ctx.strokeStyle = '#000';
            this.ctx.strokeRect(this.bossX - 50, this.bossY - 60, 100, 10);
        }

        this.player.draw(this.ctx);`;
code = code.replace(drawOld, drawNew);

// Draw Bonus Stage Overlay
const drawUiOld = `// Draw HUD`;
const drawUiNew = `// Draw HUD
        if (this.isBonusStage) {
            this.ctx.fillStyle = 'rgba(251, 191, 36, 0.2)';
            this.ctx.fillRect(0, 0, this.logicalWidth, this.logicalHeight);
            this.ctx.font = '900 40px sans-serif';
            this.ctx.fillStyle = '#F59E0B';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('BONUS TIME: ' + Math.ceil(this.bonusTimer), this.logicalWidth/2, 80);
        }
        if (this.bossActive) {
            this.ctx.fillStyle = 'rgba(239, 68, 68, 0.1)';
            this.ctx.fillRect(0, 0, this.logicalWidth, this.logicalHeight);
            this.ctx.font = '900 40px sans-serif';
            this.ctx.fillStyle = '#EF4444';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('BOSS FIGHT!', this.logicalWidth/2, 80);
        }
`;
code = code.replace(drawUiOld, drawUiNew);


fs.writeFileSync('src/game/engine.ts', code);
