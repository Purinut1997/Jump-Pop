import { playJumpSound, playPopSound, playWrongSound, toggleBGM } from '../utils/audio';

export interface GameEngineState {
    score: number;
    lives: number;
    combo: number;
    gameOver: boolean;
    onGameOver?: (score: number) => void;
    onScoreChange?: (score: number) => void;
    onLivesChange?: (lives: number) => void;
    onComboChange?: (combo: number) => void;
    onQuestionNeed?: () => void;
}

export class Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number = 1;
    color: string;

    constructor(x: number, y: number, color: string) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 200;
        this.vy = (Math.random() - 0.5) * 200;
        this.color = color;
    }

    update(dt: number) {
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.life -= dt * 2;
    }

    draw(ctx: CanvasRenderingContext2D) {
        if (this.life <= 0) return;
        ctx.fillStyle = this.color;
        ctx.globalAlpha = Math.max(0, this.life);
        ctx.beginPath();
        ctx.arc(this.x, this.y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    }
}

export class FloatingText {
    x: number;
    y: number;
    text: string;
    color: string;
    life: number = 1.5;
    vy: number = -50;

    constructor(x: number, y: number, text: string, color: string) {
        this.x = x;
        this.y = y;
        this.text = text;
        this.color = color;
    }

    update(dt: number) {
        this.y += this.vy * dt;
        this.life -= dt;
    }

    draw(ctx: CanvasRenderingContext2D) {
        if (this.life <= 0) return;
        ctx.globalAlpha = Math.max(0, this.life / 1.5);
        ctx.fillStyle = this.color;
        ctx.font = '900 28px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 4;
        ctx.strokeText(this.text, this.x, this.y);
        ctx.fillText(this.text, this.x, this.y);
        ctx.globalAlpha = 1;
    }
}

export class Hazard {
    x: number;
    y: number;
    vx: number;
    emoji: string;
    radius: number = 25;
    time: number = 0;

    constructor(x: number, y: number, vx: number, emoji: string) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.emoji = emoji;
    }

    update(dt: number) {
        this.x += this.vx * dt;
        this.time += dt;
        this.y += Math.sin(this.time * 5) * 2;
    }

    draw(ctx: CanvasRenderingContext2D) {
        ctx.font = '40px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.emoji, this.x, this.y);
    }
}

export class Balloon {
    x: number;
    y: number;
    baseY: number;
    vx: number;
    text: string;
    isCorrect: boolean;
    popped: boolean = false;
    radius: number;
    color: string;
    time: number = 0;
    powerupType: 'none' | 'gold' | 'ice';
    isBomb: boolean;

    constructor(x: number, y: number, vx: number, text: string, isCorrect: boolean, powerupType: 'none' | 'gold' | 'ice' = 'none', radius: number = 35, isBomb: boolean = false) {
        this.x = x;
        this.y = y;
        this.baseY = y;
        this.vx = vx;
        this.text = text;
        this.isCorrect = isCorrect;
        this.powerupType = powerupType;
        this.radius = radius;
        this.isBomb = isBomb;
        
        if (this.isBomb) {
            this.color = '#1f2937'; // Dark gray/black for bomb
        } else if (powerupType === 'gold') {
            this.color = '#FBBF24'; // Gold
        } else if (powerupType === 'ice') {
            this.color = '#7DD3FC'; // Ice blue
        } else {
            const colors = ['#f87171', '#60a5fa', '#34d399', '#fbbf24', '#c084fc'];
            this.color = colors[Math.floor(Math.random() * colors.length)];
        }
    }

    update(dt: number, canvasWidth: number) {
        this.x += this.vx * dt;
        this.time += dt;
        this.y = this.baseY + Math.sin(this.time * 2) * 15;

        // Bounce off walls
        if (this.x < this.radius) {
            this.x = this.radius;
            this.vx *= -1;
        } else if (this.x > canvasWidth - this.radius) {
            this.x = canvasWidth - this.radius;
            this.vx *= -1;
        }
    }

    draw(ctx: CanvasRenderingContext2D) {
        if (this.popped) return;

        // String
        ctx.beginPath();
        ctx.moveTo(this.x, this.y + this.radius);
        ctx.lineTo(this.x, this.y + this.radius + 25);
        ctx.strokeStyle = '#1F2937';
        ctx.lineWidth = 4;
        ctx.stroke();

        // Balloon
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.strokeStyle = '#1F2937';
        ctx.lineWidth = 5;
        ctx.stroke();

        // Highlight
        ctx.beginPath();
        ctx.arc(this.x - 8, this.y - 12, this.radius * 0.3, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.fill();

        // Text
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#1F2937';
        ctx.lineWidth = 4;
        ctx.font = '900 22px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        if (this.powerupType !== 'none') {
            ctx.font = '900 32px "Plus Jakarta Sans", sans-serif';
        } else {
            ctx.strokeText(this.text, this.x, this.y);
        }
        ctx.fillText(this.text, this.x, this.y);
    }
}

export class Player {
    x: number;
    y: number;
    vy: number = 0;
    width: number = 80;
    height: number = 80;
    emoji: string;
    isJumping: boolean = false;
    hasPoppedThisJump: boolean = false;
    gravity: number = 2000;
    jumpForce: number = -1150;
    
    // Animation state
    time: number = 0;
    scaleX: number = 1;
    scaleY: number = 1;

    constructor(x: number, y: number, emoji: string) {
        this.x = x;
        this.y = y;
        this.emoji = emoji;
    }

    jump(screenHeight: number = 600) {
        if (!this.isJumping) {
            const desiredHeight = Math.max(250, screenHeight * 0.65);
            this.vy = -Math.sqrt(2 * this.gravity * desiredHeight);
            this.isJumping = true;
            this.hasPoppedThisJump = false;
            
            // Jump squash & stretch (thin and tall)
            this.scaleX = 0.7;
            this.scaleY = 1.3;
            
            playJumpSound();
        }
    }

    update(dt: number, floorY: number) {
        this.time += dt;
        this.vy += this.gravity * dt;
        this.y += this.vy * dt;

        if (this.y > floorY - this.height) {
            // Landing impact animation
            if (this.isJumping) {
                this.scaleX = 1.3;
                this.scaleY = 0.7;
            }
            this.y = floorY - this.height;
            this.vy = 0;
            this.isJumping = false;
            this.hasPoppedThisJump = false;
        }
        
        // Smoothly return scale to 1 (spring physics)
        this.scaleX += (1 - this.scaleX) * 12 * dt;
        this.scaleY += (1 - this.scaleY) * 12 * dt;
    }

    draw(ctx: CanvasRenderingContext2D) {
        let currentScaleX = this.scaleX;
        let currentScaleY = this.scaleY;
        let yOffset = 0;
        let rotation = 0;
        
        // Idle breathing animation
        if (!this.isJumping) {
            currentScaleX *= 1 + Math.sin(this.time * 6) * 0.03; 
            currentScaleY *= 1 + Math.cos(this.time * 6) * 0.06;
            yOffset = Math.sin(this.time * 6) * 2;
        } else {
            // Rotate slightly when falling vs jumping
            rotation = this.vy * 0.0003;
        }

        ctx.save();
        
        // Anchor to the bottom-center of the character
        ctx.translate(this.x, this.y + this.height + yOffset);
        ctx.rotate(rotation);
        ctx.scale(currentScaleX, currentScaleY);
        
        ctx.font = '80px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        // Draw at 0, 0 because we translated to the anchor point
        ctx.fillText(this.emoji, 0, 0);
        
        ctx.restore();
    }

    getBounds() {
        return {
            x: this.x - this.width / 2,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }
}

export class GameEngine {
    canvas: HTMLCanvasElement;
    ctx: CanvasRenderingContext2D;
    logicalWidth: number = 800;
    logicalHeight: number = 600;
    player: Player;
    balloons: Balloon[] = [];
    particles: Particle[] = [];
    floatingTexts: FloatingText[] = [];
    hazards: Hazard[] = [];
    stars: {x: number, y: number, size: number, opacity: number}[] = [];
    
    lastTime: number = 0;
    animationId: number = 0;
    state: GameEngineState;
    difficulty: string;
    slowMotionTimer: number = 0;
    
    questionTimer: number = 0;
    maxQuestionTimer: number = 30; // 30 seconds per question
    
    floorY: number;

    constructor(canvas: HTMLCanvasElement, character: string, difficulty: string, state: GameEngineState) {
        this.canvas = canvas;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('No 2d context');
        this.ctx = ctx;
        this.state = state;
        this.difficulty = difficulty;

        this.floorY = canvas.height - 40;
        this.player = new Player(canvas.width / 2, this.floorY, character);

        for (let i = 0; i < 50; i++) {
            this.stars.push({
                x: Math.random() * 2000,
                y: Math.random() * 1000,
                size: Math.random() * 2 + 1,
                opacity: Math.random() * 10
            });
        }

        // Bind events
        this.handleTap = this.handleTap.bind(this);
        this.canvas.addEventListener('mousedown', this.handleTap);
        this.canvas.addEventListener('touchstart', this.handleTap, { passive: false });
    }

    resize(width: number, height: number) {
        const dpr = window.devicePixelRatio || 1;
        this.canvas.width = width * dpr;
        this.canvas.height = height * dpr;
        this.logicalWidth = width;
        this.logicalHeight = height;
        
        this.ctx.setTransform(1, 0, 0, 1, 0, 0);
        this.ctx.scale(dpr, dpr);

        this.floorY = height - 40;
        
        // Keep player on floor if standing
        if (!this.player.isJumping) {
            this.player.y = this.floorY - this.player.height;
        } else if (this.player.y > this.floorY - this.player.height) {
            this.player.y = this.floorY - this.player.height;
            this.player.vy = 0;
            this.player.isJumping = false;
        }

        // Force player to be exactly in the center of the screen
        this.player.x = width / 2;
    }

    bgmStarted: boolean = false;

    handleTap(e: Event) {
        e.preventDefault(); // Prevent scrolling on touch
        if (this.state.gameOver) return;
        
        if (!this.bgmStarted) {
            toggleBGM(true);
            this.bgmStarted = true;
        }

        this.player.jump(this.logicalHeight);
    }

    setQuestion(correctText: string, wrongTexts: string[]) {
        this.balloons = [];
        this.questionTimer = this.maxQuestionTimer; // Reset timer for new question
        
        // Ensure exactly 3 balloons (1 correct, 2 wrong)
        const selectedWrongs = wrongTexts.slice(0, 2);
        const allTexts = [{t: correctText, c: true}, ...selectedWrongs.map(t => ({t, c: false}))];
        
        // Shuffle the choices
        for (let i = allTexts.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [allTexts[i], allTexts[j]] = [allTexts[j], allTexts[i]];
        }

        const baseY = Math.max(160, this.floorY - 350); // Safe margin below HUD
        const balloonRadius = this.logicalWidth < 500 ? 30 : 35; // Smaller on mobile
        
        // Define vertical hover levels
        const levels = [baseY - 70, baseY, baseY + 70, baseY - 35];
        
        // Shuffle the levels so the height is randomly assigned to each balloon
        for (let i = levels.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [levels[i], levels[j]] = [levels[j], levels[i]];
        }
        
        const spacing = this.logicalWidth / 3;

        allTexts.forEach((item, i) => {
            // Distribute balloons roughly across the screen width (left, center, right)
            const x = spacing * i + spacing / 2;
            const y = levels[i];
            
            // Random direction and speed
            const vx = (Math.random() > 0.5 ? 1 : -1) * (70 + Math.random() * 50); 
            this.balloons.push(new Balloon(x, y, vx, item.t, item.c, 'none', balloonRadius));
        });

        // Spawn Bomb Balloon Challenge? (25% chance)
        if (Math.random() < 0.25) {
            const bx = Math.random() * (this.logicalWidth - 100) + 50;
            const by = levels[3]; // Use the 4th level slot
            const bvx = (Math.random() > 0.5 ? 1 : -1) * (90 + Math.random() * 40);
            this.balloons.push(new Balloon(bx, by, bvx, '💣', false, 'none', balloonRadius, true));
        }

        // Spawn powerup? (10% chance)
        if (Math.random() < 0.10) { 
            const pType = Math.random() > 0.5 ? 'gold' : 'ice';
            const px = Math.random() * (this.logicalWidth - 100) + 50;
            const py = baseY - 120 + Math.random() * 20;
            const pvx = (Math.random() > 0.5 ? 1 : -1) * 80;
            this.balloons.push(new Balloon(px, py, pvx, pType === 'gold' ? '🌟' : '🧊', false, pType, balloonRadius));
        }

        // Spawn hazard? (Hard mode only)
        if (this.difficulty === 'hard' && Math.random() < 0.5) {
            const hy = baseY + 40 + Math.random() * 40;
            const hvx = (Math.random() > 0.5 ? 1 : -1) * (150 + Math.random() * 60);
            const hx = hvx > 0 ? -50 : this.logicalWidth + 50;
            const emoji = Math.random() > 0.5 ? '🦅' : '🦇';
            this.hazards.push(new Hazard(hx, hy, hvx, emoji));
        }
    }

    createExplosion(x: number, y: number, color: string) {
        for (let i = 0; i < 20; i++) {
            this.particles.push(new Particle(x, y, color));
        }
    }

    checkCollisions() {
        if (this.state.gameOver) return;

        const pBounds = this.player.getBounds();

        // Balloon Collisions
        if (!this.player.hasPoppedThisJump) {
            for (let i = this.balloons.length - 1; i >= 0; i--) {
                const b = this.balloons[i];
                if (b.popped) continue;

                // Simple circle-rect collision approx
                const dx = Math.abs(b.x - (pBounds.x + pBounds.width / 2));
                const dy = Math.abs(b.y - (pBounds.y + pBounds.height / 2));

                if (dx < (pBounds.width / 2 + b.radius * 0.8) && 
                    dy < (pBounds.height / 2 + b.radius * 0.8)) {
                    
                    b.popped = true;
                    this.player.hasPoppedThisJump = true;
                    this.createExplosion(b.x, b.y, b.color);

                    // Powerup collision
                    if (b.powerupType !== 'none') {
                        playPopSound();
                        if (b.powerupType === 'gold') {
                            if (this.state.lives < 5 && Math.random() > 0.5) {
                                this.state.lives++;
                                this.state.onLivesChange?.(this.state.lives);
                                this.floatingTexts.push(new FloatingText(b.x, b.y, '+1 ❤️', '#F43F5E'));
                            } else {
                                this.state.score += 50;
                                this.state.onScoreChange?.(this.state.score);
                                this.floatingTexts.push(new FloatingText(b.x, b.y, '+50 🪙', '#FBBF24'));
                            }
                        } else if (b.powerupType === 'ice') {
                            this.slowMotionTimer = 5;
                            this.floatingTexts.push(new FloatingText(b.x, b.y, 'Slow Motion! ❄️', '#38BDF8'));
                        }
                        this.player.hasPoppedThisJump = false; // Allow popping another balloon (the answer) in the same jump
                        break; 
                    }

                    if (b.isBomb) {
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
                    }

                    if (b.isCorrect) {
                        playPopSound();
                        
                        this.state.combo += 1;
                        this.state.onComboChange?.(this.state.combo);

                        if (this.state.combo > 0 && this.state.combo % 5 === 0 && this.state.lives < 5) {
                            this.state.lives += 1;
                            this.state.onLivesChange?.(this.state.lives);
                            this.floatingTexts.push(new FloatingText(b.x, b.y - 60, '+1 ❤️ Combo!', '#F43F5E'));
                        }
                        
                        const points = 10 * this.state.combo;
                        this.state.score += points;
                        this.state.onScoreChange?.(this.state.score);
                        
                        this.floatingTexts.push(new FloatingText(b.x, b.y, `+${points} 🪙`, '#F59E0B'));
                        if (this.state.combo > 1) {
                            this.floatingTexts.push(new FloatingText(b.x, b.y - 30, `Combo x${this.state.combo}!`, '#EF4444'));
                        }

                        // Clear other balloons and request new question
                        this.balloons = [];
                        setTimeout(() => {
                            if (!this.state.gameOver) {
                                this.state.onQuestionNeed?.();
                            }
                        }, 500);
                    } else {
                        playWrongSound();
                        this.state.combo = 0;
                        this.state.onComboChange?.(this.state.combo);
                        this.floatingTexts.push(new FloatingText(b.x, b.y, 'Miss!', '#EF4444'));

                        this.state.lives -= 1;
                        this.state.onLivesChange?.(this.state.lives);
                        if (this.state.lives <= 0) {
                            toggleBGM(false);
                            this.state.gameOver = true;
                            this.state.onGameOver?.(this.state.score);
                        }
                    }
                    break; // Only pop one answer at a time
                }
            }
        }

        // Hazard Collisions
        for (let i = this.hazards.length - 1; i >= 0; i--) {
            const h = this.hazards[i];
            const dx = Math.abs(h.x - (pBounds.x + pBounds.width / 2));
            const dy = Math.abs(h.y - (pBounds.y + pBounds.height / 2));
            if (dx < (pBounds.width / 2 + h.radius * 0.8) && 
                dy < (pBounds.height / 2 + h.radius * 0.8)) {
                
                playWrongSound();
                this.hazards.splice(i, 1); // Remove hazard
                this.player.vy = Math.abs(this.player.vy) * 0.5; // Bounce down
                this.state.combo = 0;
                this.state.onComboChange?.(this.state.combo);
                this.floatingTexts.push(new FloatingText(pBounds.x, pBounds.y, 'Ouch!', '#EF4444'));
            }
        }
    }

    update(dt: number) {
        if (this.state.gameOver) return;

        if (this.questionTimer > 0) {
            this.questionTimer -= dt;
            if (this.questionTimer <= 0) {
                // Timeout logic
                playWrongSound();
                this.state.combo = 0;
                this.state.onComboChange?.(this.state.combo);
                this.floatingTexts.push(new FloatingText(this.logicalWidth / 2, 200, 'Time Up!', '#EF4444'));
                
                this.state.lives -= 1;
                this.state.onLivesChange?.(this.state.lives);
                
                if (this.state.lives <= 0) {
                    toggleBGM(false);
                    this.state.gameOver = true;
                    this.state.onGameOver?.(this.state.score);
                } else {
                    this.balloons = [];
                    setTimeout(() => {
                        if (!this.state.gameOver) {
                            this.state.onQuestionNeed?.();
                        }
                    }, 1000);
                }
            }
        }

        if (this.slowMotionTimer > 0) {
            this.slowMotionTimer -= dt;
        }
        const balloonDt = this.slowMotionTimer > 0 ? dt * 0.3 : dt;

        this.player.update(dt, this.floorY);
        this.balloons.forEach(b => b.update(balloonDt, this.logicalWidth));
        
        for (let i = this.hazards.length - 1; i >= 0; i--) {
            this.hazards[i].update(balloonDt);
            if (this.hazards[i].x < -100 || this.hazards[i].x > this.logicalWidth + 100) {
                this.hazards.splice(i, 1);
            }
        }
        
        for (let i = this.particles.length - 1; i >= 0; i--) {
            this.particles[i].update(dt);
            if (this.particles[i].life <= 0) {
                this.particles.splice(i, 1);
            }
        }

        for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
            this.floatingTexts[i].update(dt);
            if (this.floatingTexts[i].life <= 0) {
                this.floatingTexts.splice(i, 1);
            }
        }

        this.checkCollisions();
    }

    draw() {
        // Dynamic Environment based on score
        const score = this.state.score;
        let grad = this.ctx.createLinearGradient(0, 0, 0, this.logicalHeight);
        
        if (score < 500) {
            // Day
            grad.addColorStop(0, '#93C5FD');
            grad.addColorStop(1, '#BAE6FD');
        } else if (score < 1000) {
            // Sunset
            grad.addColorStop(0, '#FDBA74');
            grad.addColorStop(1, '#F9A8D4');
        } else {
            // Night
            grad.addColorStop(0, '#1E3A8A');
            grad.addColorStop(1, '#312E81');
        }
        this.ctx.fillStyle = grad;
        this.ctx.fillRect(0, 0, this.logicalWidth, this.logicalHeight);

        // Draw Stars if Night
        if (score >= 1000) {
            this.ctx.fillStyle = '#ffffff';
            this.stars.forEach(s => {
                this.ctx.globalAlpha = Math.abs(Math.sin(performance.now() / 1000 + s.opacity));
                this.ctx.beginPath();
                this.ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
                this.ctx.fill();
            });
            this.ctx.globalAlpha = 1;
        }

        // Draw ground
        const gHeight = this.logicalHeight - this.floorY;
        let groundTop = '#047857';
        let groundBase = '#059669';
        let groundHigh = 'rgba(52, 211, 153, 0.4)';
        
        if (score >= 1000) {
            groundTop = '#064E3B';
            groundBase = '#065F46';
            groundHigh = 'rgba(16, 185, 129, 0.2)';
        } else if (score >= 500) {
            groundTop = '#047857';
            groundBase = '#059669';
            groundHigh = 'rgba(251, 146, 60, 0.2)';
        }

        this.ctx.fillStyle = groundBase;
        this.ctx.fillRect(0, this.floorY, this.logicalWidth, gHeight);
        this.ctx.fillStyle = groundTop;
        this.ctx.fillRect(0, this.floorY, this.logicalWidth, 12);
        this.ctx.fillStyle = groundHigh;
        this.ctx.fillRect(0, this.floorY + 12, this.logicalWidth, 6);

        this.balloons.forEach(b => b.draw(this.ctx));
        this.hazards.forEach(h => h.draw(this.ctx));
        this.player.draw(this.ctx);
        this.particles.forEach(p => p.draw(this.ctx));
        this.floatingTexts.forEach(f => f.draw(this.ctx));
        
        // Draw slow motion overlay
        if (this.slowMotionTimer > 0) {
            this.ctx.fillStyle = 'rgba(125, 211, 252, 0.2)';
            this.ctx.fillRect(0, 0, this.logicalWidth, this.logicalHeight);
        }

        // Draw Timer Bar
        if (!this.state.gameOver && this.questionTimer > 0 && this.balloons.length > 0) {
            const barWidth = this.logicalWidth - 100; // 50px padding on each side
            const percentage = this.questionTimer / this.maxQuestionTimer;
            
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
            this.ctx.beginPath();
            this.ctx.roundRect(50, 160, barWidth, 16, 8);
            this.ctx.fill();

            let timerColor = '#34d399'; // Green
            if (percentage < 0.3) {
                timerColor = '#ef4444'; // Red
            } else if (percentage < 0.6) {
                timerColor = '#fbbf24'; // Yellow
            }

            this.ctx.fillStyle = timerColor;
            this.ctx.beginPath();
            this.ctx.roundRect(50, 160, barWidth * percentage, 16, 8);
            this.ctx.fill();
        }
    }

    loop(timestamp: number) {
        if (!this.lastTime) this.lastTime = timestamp;
        const dt = Math.min((timestamp - this.lastTime) / 1000, 0.1);
        this.lastTime = timestamp;

        this.update(dt);
        this.draw();

        this.animationId = requestAnimationFrame((t) => this.loop(t));
    }

    start() {
        this.lastTime = performance.now();
        this.loop(this.lastTime);
    }

    destroy() {
        toggleBGM(false);
        cancelAnimationFrame(this.animationId);
        this.canvas.removeEventListener('mousedown', this.handleTap);
        this.canvas.removeEventListener('touchstart', this.handleTap);
    }
}
