import React, { useEffect, useRef, useState } from 'react';
import { GameEngine, GameEngineState } from '../game/engine';
import { generateQuestion, Question, Difficulty } from '../utils/questions';
import { initAudio } from '../utils/audio';

interface GameCanvasProps {
    activeBuff: string;
    theme: string;
    character: string;
    difficulty: Difficulty;
  category: any;
    onGameOver: (score: number) => void;
    onScoreUpdate: (score: number) => void;
}

export interface GameCanvasRef { revive: () => void; }

const GameCanvas = React.forwardRef<GameCanvasRef, GameCanvasProps>(({ character, difficulty, category, activeBuff, theme, onGameOver, onScoreUpdate }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const engineRef = useRef<GameEngine | null>(null);
    
    const [score, setScore] = useState(0);
    const [lives, setLives] = useState(5);
    const [combo, setCombo] = useState(0);
    const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);

    React.useImperativeHandle(ref, () => ({
        revive: () => {
            if (engineRef.current) {
                engineRef.current.revive();
            }
        }
    }));

    const loadNewQuestion = () => {
        const q = generateQuestion(category, difficulty);
        setCurrentQuestion(q);
        if (engineRef.current) {
            engineRef.current.setQuestion(q.correctAnswer, q.wrongAnswers);
        }
    };

    useEffect(() => {
        if (!canvasRef.current) return;

        // Initialize Audio Context on first mount/interaction
        initAudio();

        const canvas = canvasRef.current;
        
        const resizeCanvas = () => {
            const parent = canvas.parentElement;
            if (parent && engineRef.current) {
                engineRef.current.resize(parent.clientWidth, parent.clientHeight);
            }
        };

        const state: GameEngineState = {
            score: 0,
            lives: 5,
            combo: 0,
            gameOver: false,
            onGameOver: (finalScore) => {
                onGameOver(finalScore);
            },
            onScoreChange: (newScore) => {
                setScore(newScore);
                onScoreUpdate(newScore);
            },
            onLivesChange: (newLives) => {
                setLives(newLives);
            },
            onComboChange: (newCombo) => {
                setCombo(newCombo);
            },
            onQuestionNeed: () => {
                loadNewQuestion();
            }
        };

        const engine = new GameEngine(canvas, character, difficulty, category, state, activeBuff, theme);
        engineRef.current = engine;
        
        // Initial resize
        const parent = canvas.parentElement;
        if (parent) {
            engine.resize(parent.clientWidth, parent.clientHeight);
        }
        window.addEventListener('resize', resizeCanvas);

        engine.start();

        loadNewQuestion();

        return () => {
            window.removeEventListener('resize', resizeCanvas);
            engine.destroy();
        };
    }, []);

    return (
        <div className="relative w-full h-full flex flex-col overflow-hidden">
            {/* HUD Overlay */}
            <div className="absolute top-2 left-2 right-14 sm:top-6 sm:left-6 sm:right-20 flex flex-col sm:flex-row justify-between items-start sm:items-center pointer-events-none z-10 gap-2 sm:gap-4">
                <div className="bg-[#FBBF24] border-2 sm:border-4 border-[#B45309] rounded-xl sm:rounded-2xl px-3 py-1.5 sm:px-6 sm:py-3 shadow-[2px_2px_0px_0px_#B45309] sm:shadow-[8px_8px_0px_0px_#B45309] pointer-events-auto flex flex-row sm:flex-col items-center gap-2 sm:gap-0">
                    <div className="text-[10px] sm:text-xs uppercase font-black text-[#78350F] tracking-widest hidden sm:block sm:mb-1">Lives & Coins</div>
                    <div className="flex items-center gap-2 sm:gap-4">
                        <div className="text-xs sm:text-xl tracking-tighter">{'❤️'.repeat(lives)}{'🤍'.repeat(Math.max(0, 5 - lives))}</div>
                        <div className="text-lg sm:text-3xl font-black text-[#78350F] leading-none">🪙 {score}</div>
                    </div>
                    {combo > 1 && (
                        <div className="mt-0 sm:mt-2 ml-2 sm:ml-0 bg-white border sm:border-2 border-[#EF4444] rounded-full px-2 py-0.5 sm:px-4 sm:py-1 animate-bounce">
                            <span className="text-[#EF4444] font-black text-[10px] sm:text-sm uppercase whitespace-nowrap">🔥 x{combo}</span>
                        </div>
                    )}
                </div>
                
                {currentQuestion && (
                    <div className="bg-white/95 border-2 sm:border-4 border-[#EF4444] rounded-xl sm:rounded-3xl px-3 py-1.5 sm:px-8 sm:py-4 shadow-[2px_2px_0px_0px_#7F1D1D] sm:shadow-[8px_8px_0px_0px_#7F1D1D] text-center min-w-[140px] sm:min-w-[300px] md:min-w-[400px] pointer-events-auto self-start sm:self-center">
                        <h2 className="text-[9px] sm:text-sm font-bold text-[#EF4444] mb-0 sm:mb-1">โจทย์ (Level {difficulty})</h2>
                        <p className="text-lg sm:text-3xl md:text-5xl font-black text-[#1F2937] leading-tight sm:leading-normal">{currentQuestion.text}</p>
                    </div>
                )}
            </div>

            {/* Canvas Container */}
            <div className="absolute inset-0 w-full h-full bg-transparent z-0">
                <canvas 
                    ref={canvasRef}
                    className="w-full h-full block cursor-pointer"
                    style={{ touchAction: 'none' }}
                />
            </div>
            
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 sm:bottom-10 sm:left-auto sm:right-10 sm:translate-x-0 pointer-events-none z-10">
                <div className="bg-white/90 px-4 py-1.5 sm:px-8 sm:py-3 rounded-full border-2 sm:border-4 border-[#047857] shadow-[2px_2px_0px_0px_#047857] sm:shadow-[4px_4px_0px_0px_#047857] text-[#059669] font-black text-[10px] sm:text-xl whitespace-nowrap animate-pulse opacity-90">
                    แตะเพื่อกระโดด (Tap to Jump)
                </div>
            </div>
        </div>
    );
});
export default GameCanvas;
