import fs from 'fs';
let code = fs.readFileSync('src/game/engine.ts', 'utf8');

// Replace Player constructor and properties
code = code.replace(/class Player \{[\s\S]*?jump\(screenHeight: number = 600\) \{/, `class Player {
    x: number;
    y: number;
    vx: number = 0;
    vy: number = 0;
    speed: number = 500;
    width: number = 80;
    height: number = 80;
    emoji: string;
    isJumping: boolean = false;
    hasPoppedThisJump: boolean = false;
    gravity: number = 2000;
    jumpForce: number = -1150;
    maxJumps: number = 1;
    jumpsLeft: number = 1;
    hasShield: boolean = false;
    magnetRadius: number = 0;
    
    // Animation state
    time: number = 0;
    scaleX: number = 1;
    scaleY: number = 1;

    constructor(x: number, y: number, emoji: string) {
        this.x = x;
        this.y = y;
        this.emoji = emoji;
        
        // Character abilities
        if (emoji === '🐱') {
            this.speed = 800; // วิ่งเร็ว
        } else if (emoji === '🐢') {
            this.speed = 400;
            this.hasShield = true; // มีโล่กันระเบิด 1 ครั้ง (รีเซ็ตตอนเริ่ม)
        } else if (emoji === '🦄') {
            this.maxJumps = 2; // กระโดด 2 ชั้น
            this.jumpsLeft = 2;
        } else if (emoji === '🐲') {
            this.gravity = 1200; // ลอยตัวนาน
        } else if (emoji === '🐶') {
            this.magnetRadius = 250; // แม่เหล็กอ่อน
        } else if (emoji === '🛸') {
            this.speed = 700;
            this.gravity = 1500;
            this.maxJumps = 2;
            this.jumpsLeft = 2;
        }
    }

    jump(screenHeight: number = 600) {`);

// Replace jump logic for double jump
code = code.replace(/if \(\!this\.isJumping\) \{/, `if (this.jumpsLeft > 0) {
            this.jumpsLeft--;`);

// Replace landing logic to reset jumps
code = code.replace(/this\.isJumping = false;\n            this\.hasPoppedThisJump = false;/g, `this.isJumping = false;
            this.jumpsLeft = this.maxJumps;
            this.hasPoppedThisJump = false;`);

fs.writeFileSync('src/game/engine.ts', code);
