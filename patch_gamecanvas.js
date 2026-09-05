import fs from 'fs';
let code = fs.readFileSync('src/components/GameCanvas.tsx', 'utf8');

// Replace exports and props
code = code.replace(
    /interface GameCanvasProps \{/,
    `interface GameCanvasProps {\n    activeBuff: string;\n    theme: string;`
);

code = code.replace(
    /export default function GameCanvas\(\{ character, difficulty, category, onGameOver, onScoreUpdate \}: GameCanvasProps\) \{/,
    `export interface GameCanvasRef { revive: () => void; }\n\nconst GameCanvas = React.forwardRef<GameCanvasRef, GameCanvasProps>(({ character, difficulty, category, activeBuff, theme, onGameOver, onScoreUpdate }, ref) => {`
);

// Add useImperativeHandle before loadNewQuestion
code = code.replace(
    /const loadNewQuestion = \(\) => \{/,
    `React.useImperativeHandle(ref, () => ({
        revive: () => {
            if (engineRef.current) {
                engineRef.current.revive();
            }
        }
    }));

    const loadNewQuestion = () => {`
);

// Update engine instantiation
code = code.replace(
    /const engine = new GameEngine\(canvas, character, difficulty, category, state\);/,
    `const engine = new GameEngine(canvas, character, difficulty, category, state, activeBuff, theme);`
);

// Close the forwardRef
code = code.replace(
    /\);\n\}/,
    `);\n});\nexport default GameCanvas;`
);

fs.writeFileSync('src/components/GameCanvas.tsx', code);
