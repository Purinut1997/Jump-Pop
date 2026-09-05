import fs from 'fs';
let code = fs.readFileSync('src/game/engine.ts', 'utf8');

code = code.replace(
    /if \(this\.maxJumps > 1 && this\.jumpsLeft < this\.maxJumps - 1\) \{\s*\/\/ Showing double jump effect\s*this\.scaleX = 0\.5;\s*this\.scaleY = 1\.5;\s*\}\s*\/\/ Jump squash & stretch \(thin and tall\)\s*this\.scaleX = 0\.7;\s*this\.scaleY = 1\.3;/,
    `if (this.maxJumps > 1 && this.jumpsLeft < this.maxJumps - 1) {
                // Showing double jump effect
                this.scaleX = 0.5;
                this.scaleY = 1.5;
            } else {
                // Jump squash & stretch (thin and tall)
                this.scaleX = 0.7;
                this.scaleY = 1.3;
            }`
);

fs.writeFileSync('src/game/engine.ts', code);
