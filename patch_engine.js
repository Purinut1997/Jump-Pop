import fs from 'fs';
let code = fs.readFileSync('src/game/engine.ts', 'utf8');

// Magnet Effect: In update loop for balloons, if player has magnetRadius > 0 and b.isCorrect, move b towards player
const magnetLogic = `
        this.player.update(dt, this.floorY, this.logicalWidth);
        this.balloons.forEach(b => {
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
`;
code = code.replace(/this\.player\.update\(dt, this\.floorY, this\.logicalWidth\);\n\s*this\.balloons\.forEach\(b => b\.update\(balloonDt, this\.logicalWidth\)\);/, magnetLogic);

// Shield Effect: When hitting bomb/hazard
// First, in Balloon collision (Bomb)
const bombCollisionOld = `if (b.isBomb) {
                        playWrongSound();
                        this.state.combo = 0;
                        this.state.onComboChange?.(this.state.combo);
                        this.floatingTexts.push(new FloatingText(b.x, b.y, 'BOMB! -1 ❤️', '#EF4444'));
                        
                        this.state.lives -= 1;
                        this.state.onLivesChange?.(this.state.lives);
                        if (this.state.lives <= 0) {
                            toggleBGM(false);
                            this.state.gameOver = true;
                            this.state.onGameOver?.(this.state.score);
                        }
                        break;
                    }`;

const bombCollisionNew = `if (b.isBomb) {
                        playWrongSound();
                        this.state.combo = 0;
                        this.state.onComboChange?.(this.state.combo);
                        
                        if (this.player.hasShield) {
                            this.floatingTexts.push(new FloatingText(b.x, b.y, 'SHIELD BROKEN!', '#3B82F6'));
                            this.player.hasShield = false;
                        } else {
                            this.floatingTexts.push(new FloatingText(b.x, b.y, 'BOMB! -1 ❤️', '#EF4444'));
                            this.state.lives -= 1;
                            this.state.onLivesChange?.(this.state.lives);
                            if (this.state.lives <= 0) {
                                toggleBGM(false);
                                this.state.gameOver = true;
                                this.state.onGameOver?.(this.state.score);
                            }
                        }
                        break;
                    }`;
code = code.replace(bombCollisionOld, bombCollisionNew);


// Hazard Collision
const hazardCollisionOld = `playWrongSound();
                this.hazards.splice(i, 1); // Remove hazard
                this.player.vy = Math.abs(this.player.vy) * 0.5; // Bounce down
                this.state.combo = 0;
                this.state.onComboChange?.(this.state.combo);
                this.floatingTexts.push(new FloatingText(pBounds.x, pBounds.y, 'Ouch!', '#EF4444'));`;

const hazardCollisionNew = `playWrongSound();
                this.hazards.splice(i, 1); // Remove hazard
                this.player.vy = Math.abs(this.player.vy) * 0.5; // Bounce down
                this.state.combo = 0;
                this.state.onComboChange?.(this.state.combo);
                if (this.player.hasShield) {
                    this.floatingTexts.push(new FloatingText(pBounds.x, pBounds.y, 'SHIELD BROKEN!', '#3B82F6'));
                    this.player.hasShield = false;
                } else {
                    this.floatingTexts.push(new FloatingText(pBounds.x, pBounds.y, 'Ouch!', '#EF4444'));
                    // Missing lives reduction for hazard in original? Let's add it or keep it as is.
                    // The original didn't reduce lives on hazard? Ah wait, it didn't!
                    this.state.lives -= 1;
                    this.state.onLivesChange?.(this.state.lives);
                    if (this.state.lives <= 0) {
                        toggleBGM(false);
                        this.state.gameOver = true;
                        this.state.onGameOver?.(this.state.score);
                    }
                }`;
code = code.replace(hazardCollisionOld, hazardCollisionNew);

// Draw Shield
const drawPlayerOld = `this.player.draw(this.ctx);`;
const drawPlayerNew = `this.player.draw(this.ctx);
        if (this.player.hasShield) {
            this.ctx.save();
            this.ctx.beginPath();
            this.ctx.arc(this.player.x, this.player.y - this.player.height / 2, this.player.width * 0.8, 0, Math.PI * 2);
            this.ctx.fillStyle = 'rgba(59, 130, 246, 0.3)';
            this.ctx.fill();
            this.ctx.lineWidth = 4;
            this.ctx.strokeStyle = 'rgba(59, 130, 246, 0.8)';
            this.ctx.stroke();
            this.ctx.restore();
        }`;
code = code.replace(drawPlayerOld, drawPlayerNew);

// Add Jetpack and Shield as powerups (currently we have gold and ice)
// In setQuestion
const powerupOld = `const pType = Math.random() > 0.5 ? 'gold' : 'ice';
            const px = Math.random() * (this.logicalWidth - 100) + 50;
            const py = baseY - 120 + Math.random() * 20;
            const pvx = (Math.random() > 0.5 ? 1 : -1) * 80;
            this.balloons.push(new Balloon(px, py, pvx, pType === 'gold' ? '🌟' : '🧊', false, pType, balloonRadius));`;

const powerupNew = `const rPower = Math.random();
            let pType = 'gold';
            let pIcon = '🌟';
            if (rPower > 0.75) { pType = 'ice'; pIcon = '🧊'; }
            else if (rPower > 0.5) { pType = 'shield'; pIcon = '🛡️'; }
            else if (rPower > 0.25) { pType = 'jetpack'; pIcon = '🚀'; }
            
            const px = Math.random() * (this.logicalWidth - 100) + 50;
            const py = baseY - 120 + Math.random() * 20;
            const pvx = (Math.random() > 0.5 ? 1 : -1) * 80;
            this.balloons.push(new Balloon(px, py, pvx, pIcon, false, pType as any, balloonRadius));`;
code = code.replace(powerupOld, powerupNew);

// Powerup Collision
const powerupCollOld = `} else if (b.powerupType === 'ice') {
                            this.slowMotionTimer = 5;
                            this.floatingTexts.push(new FloatingText(b.x, b.y, 'Slow Motion! ❄️', '#38BDF8'));
                        }`;
const powerupCollNew = `} else if (b.powerupType === 'ice') {
                            this.slowMotionTimer = 5;
                            this.floatingTexts.push(new FloatingText(b.x, b.y, 'Slow Motion! ❄️', '#38BDF8'));
                        } else if (b.powerupType === 'shield') {
                            this.player.hasShield = true;
                            this.floatingTexts.push(new FloatingText(b.x, b.y, 'Shield! 🛡️', '#3B82F6'));
                        } else if (b.powerupType === 'jetpack') {
                            this.player.vy = -1800; // Super jump!
                            this.floatingTexts.push(new FloatingText(b.x, b.y, 'Jetpack! 🚀', '#EF4444'));
                        }`;
code = code.replace(powerupCollOld, powerupCollNew);


fs.writeFileSync('src/game/engine.ts', code);
