import React, { useState, useEffect } from 'react';
import GameCanvas from './components/GameCanvas';
import { Difficulty } from './utils/questions';
import { initAudio } from './utils/audio';

type GameStatus = 'menu' | 'playing' | 'gameover';

const CHARACTERS = [
  { id: '🐰', name: 'กระต่าย', price: 0 },
  { id: '🐱', name: 'แมว', price: 0 },
  { id: '🦄', name: 'ยูนิคอร์น', price: 500 },
  { id: '🐲', name: 'มังกร', price: 1000 },
  { id: '🤖', name: 'หุ่นยนต์', price: 1500 }
];

export default function App() {
  const [status, setStatus] = useState<GameStatus>('menu');
  const [character, setCharacter] = useState<string>('🐰');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [lastScore, setLastScore] = useState<number>(0);
  const [earnedCoins, setEarnedCoins] = useState<number>(0);

  const [totalCoins, setTotalCoins] = useState<number>(0);
  const [unlockedChars, setUnlockedChars] = useState<string[]>(['🐰', '🐱']);

  useEffect(() => {
    const savedCoins = localStorage.getItem('jumpPopCoins');
    const savedChars = localStorage.getItem('jumpPopChars');
    if (savedCoins) setTotalCoins(parseInt(savedCoins));
    if (savedChars) setUnlockedChars(JSON.parse(savedChars));
  }, []);

  const saveProgress = (coins: number, unlocked: string[]) => {
    localStorage.setItem('jumpPopCoins', coins.toString());
    localStorage.setItem('jumpPopChars', JSON.stringify(unlocked));
  };

  const startGame = () => {
    initAudio();
    setStatus('playing');
  };

  const handleGameOver = (score: number) => {
    setLastScore(score);
    setStatus('gameover');
    
    // 10% of score becomes coins
    const coins = Math.floor(score / 10);
    setEarnedCoins(coins);
    
    const newTotal = totalCoins + coins;
    setTotalCoins(newTotal);
    saveProgress(newTotal, unlockedChars);
  };

  const unlockCharacter = (charId: string, price: number) => {
    if (totalCoins >= price) {
      const newTotal = totalCoins - price;
      const newUnlocked = [...unlockedChars, charId];
      setTotalCoins(newTotal);
      setUnlockedChars(newUnlocked);
      setCharacter(charId);
      saveProgress(newTotal, newUnlocked);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#93C5FD] grid place-items-center p-2 sm:p-4 md:p-8 font-sans overflow-x-hidden overflow-y-auto relative" style={{ background: 'linear-gradient(to bottom, #93C5FD 0%, #BAE6FD 100%)' }}>
      
      {status === 'menu' && (
        <div className="bg-white p-4 sm:p-8 md:p-10 rounded-[2rem] sm:rounded-[3rem] border-2 sm:border-4 border-[#3B82F6] shadow-[8px_8px_0px_0px_#1E3A8A] sm:shadow-[12px_12px_0px_0px_#1E3A8A] max-w-2xl w-full text-center relative z-10 m-2">
          
          <div className="flex justify-end mb-2 sm:mb-4">
            <div className="bg-[#FBBF24] border-2 sm:border-4 border-[#B45309] rounded-full px-4 py-1.5 sm:px-6 sm:py-2 shadow-[2px_2px_0px_0px_#B45309] sm:shadow-[4px_4px_0px_0px_#B45309] flex items-center gap-2">
              <span className="text-xl sm:text-2xl">🪙</span>
              <span className="font-black text-[#78350F] text-lg sm:text-xl">{totalCoins}</span>
            </div>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-6xl font-black text-[#1F2937] mb-1 sm:mb-2 mt-2">
            Jump & Pop Logic
          </h1>
          <p className="text-[#3B82F6] font-bold mb-6 sm:mb-8 uppercase tracking-wider text-xs sm:text-sm md:text-base">กระโดดป๊อป ตรรกะมหาสนุก</p>

          <div className="mb-6 sm:mb-8 bg-sky-50 rounded-2xl sm:rounded-3xl p-4 sm:p-6 border-2 sm:border-4 border-sky-100">
            <h3 className="text-xs sm:text-sm font-black text-[#1E3A8A] uppercase tracking-widest mb-3 sm:mb-4">ร้านค้าตัวละคร (Character Store)</h3>
            <div className="flex flex-wrap justify-center gap-2 sm:gap-4">
              {CHARACTERS.map(char => {
                const isUnlocked = unlockedChars.includes(char.id);
                const isSelected = character === char.id;
                
                return (
                  <div key={char.id} className="flex flex-col items-center gap-1 sm:gap-2">
                    <button
                      onClick={() => {
                        if (isUnlocked) {
                          setCharacter(char.id);
                        } else {
                          unlockCharacter(char.id, char.price);
                        }
                      }}
                      className={`text-3xl sm:text-5xl w-14 h-14 sm:w-20 sm:h-20 flex items-center justify-center rounded-xl sm:rounded-2xl transition-transform border-2 sm:border-4 ${
                        isSelected 
                          ? 'bg-white border-[#3B82F6] scale-110 shadow-[2px_2px_0px_0px_#1E3A8A] sm:shadow-[4px_4px_0px_0px_#1E3A8A] z-10' 
                          : isUnlocked 
                            ? 'bg-gray-50 border-gray-200 hover:border-[#93C5FD] hover:-translate-y-1 cursor-pointer'
                            : 'bg-gray-200 border-gray-300 opacity-60 grayscale cursor-pointer hover:grayscale-0'
                      }`}
                    >
                      {char.id}
                    </button>
                    {!isUnlocked && (
                      <div className="bg-[#FBBF24] text-[#78350F] text-[10px] sm:text-xs font-black px-2 sm:px-3 py-0.5 sm:py-1 rounded-full border sm:border-2 border-[#B45309]">
                        🪙 {char.price}
                      </div>
                    )}
                    {isUnlocked && !isSelected && (
                      <div className="text-[#34D399] text-[10px] sm:text-xs font-black px-2 sm:px-3 py-0.5 sm:py-1">
                        Unlocked
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mb-6 sm:mb-10">
            <h3 className="text-xs sm:text-sm font-black text-[#1E3A8A] uppercase tracking-widest mb-3 sm:mb-4">ระดับความยาก (Difficulty)</h3>
            <div className="flex flex-col sm:flex-row justify-center gap-2 sm:gap-3 md:gap-6">
              {(['easy', 'medium', 'hard'] as Difficulty[]).map(diff => (
                <button
                  key={diff}
                  onClick={() => setDifficulty(diff)}
                  className={`px-4 sm:px-6 md:px-10 py-2 sm:py-3 rounded-full font-black capitalize transition-all border-2 sm:border-4 text-base sm:text-lg w-full sm:w-auto ${
                    difficulty === diff
                      ? diff === 'hard' 
                        ? 'bg-[#EF4444] border-[#7F1D1D] text-white shadow-[2px_2px_0px_0px_#7F1D1D] sm:shadow-[4px_4px_0px_0px_#7F1D1D] -translate-y-1'
                        : 'bg-[#FBBF24] border-[#B45309] text-[#78350F] shadow-[2px_2px_0px_0px_#78350F] sm:shadow-[4px_4px_0px_0px_#78350F] -translate-y-1'
                      : 'bg-white border-[#E5E7EB] text-gray-400 hover:border-[#93C5FD] hover:text-[#3B82F6]'
                  }`}
                >
                  {diff}
                  {diff === 'hard' && difficulty === 'hard' && <span className="ml-2">🦅</span>}
                </button>
              ))}
            </div>
          </div>

          <button 
            onClick={startGame}
            className="w-full bg-[#34D399] border-2 sm:border-4 border-[#047857] text-white text-2xl sm:text-3xl font-black py-3 sm:py-5 rounded-full shadow-[4px_4px_0px_0px_#047857] sm:shadow-[8px_8px_0px_0px_#047857] hover:-translate-y-1 active:translate-y-1 active:shadow-[2px_2px_0px_0px_#047857] transition-all"
          >
            PLAY
          </button>

          <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t-4 border-dashed border-sky-100">
            <p className="text-[#3B82F6] font-black text-[10px] sm:text-xs tracking-[0.2em] uppercase opacity-60 hover:opacity-100 transition-opacity">
              Created by MIKPURINUT
            </p>
          </div>
        </div>
      )}

      {status === 'playing' && (
        <div className="fixed inset-0 w-full h-full flex flex-col items-center justify-center z-50 bg-[#93C5FD]">
          <button 
            onClick={() => setStatus('menu')}
            className="absolute top-2 right-2 sm:top-4 sm:right-4 z-50 bg-white text-[#EF4444] border-2 sm:border-4 border-[#EF4444] shadow-[2px_2px_0px_0px_#7F1D1D] sm:shadow-[4px_4px_0px_0px_#7F1D1D] font-black w-10 h-10 sm:w-12 sm:h-12 rounded-full hover:-translate-y-1 active:translate-y-1 active:shadow-[1px_1px_0px_0px_#7F1D1D] transition-all flex items-center justify-center text-lg sm:text-xl"
          >
            ✕
          </button>
          <GameCanvas 
            character={character} 
            difficulty={difficulty} 
            onGameOver={handleGameOver}
            onScoreUpdate={() => {}}
          />
        </div>
      )}

      {status === 'gameover' && (
        <div className="bg-white p-6 sm:p-10 rounded-[2rem] sm:rounded-[3rem] border-2 sm:border-4 border-[#EF4444] shadow-[8px_8px_0px_0px_#7F1D1D] sm:shadow-[12px_12px_0px_0px_#7F1D1D] max-w-sm w-full text-center relative z-10 animate-in zoom-in duration-300 mx-2">
          <div className="text-5xl sm:text-6xl mb-2 sm:mb-4">💥</div>
          <h2 className="text-3xl sm:text-4xl font-black text-[#1F2937] mb-1 sm:mb-2">Game Over!</h2>
          <p className="text-[#EF4444] font-bold mb-4 sm:mb-6 text-sm sm:text-base">ความพยายามดีมาก!</p>
          
          <div className="bg-white border-2 sm:border-4 border-[#3B82F6] shadow-[4px_4px_0px_0px_#1E3A8A] sm:shadow-[6px_6px_0px_0px_#1E3A8A] rounded-xl sm:rounded-2xl py-4 sm:py-6 mb-3 sm:mb-4">
            <p className="text-[10px] sm:text-xs font-black text-[#1E3A8A] uppercase tracking-widest mb-1">คะแนน (Score)</p>
            <p className="text-4xl sm:text-5xl font-black text-[#3B82F6]">{lastScore.toString().padStart(4, '0')}</p>
          </div>

          <div className="bg-[#FBBF24] border-2 sm:border-4 border-[#B45309] rounded-xl sm:rounded-2xl py-3 sm:py-4 mb-6 sm:mb-8 text-[#78350F]">
            <p className="text-[10px] sm:text-xs font-black uppercase tracking-widest mb-1">เหรียญที่ได้ (Coins)</p>
            <p className="text-2xl sm:text-3xl font-black">+{earnedCoins} 🪙</p>
          </div>

          <button 
            onClick={startGame}
            className="w-full bg-[#FBBF24] border-2 sm:border-4 border-[#B45309] text-[#78350F] text-lg sm:text-xl font-black py-3 sm:py-4 rounded-full shadow-[4px_4px_0px_0px_#B45309] sm:shadow-[6px_6px_0px_0px_#B45309] hover:-translate-y-1 active:translate-y-1 active:shadow-[1px_1px_0px_0px_#B45309] transition-all mb-3 sm:mb-4"
          >
            Play Again
          </button>
          <button 
            onClick={() => setStatus('menu')}
            className="w-full bg-white border-2 sm:border-4 border-[#1F2937] text-[#1F2937] text-base sm:text-lg font-black py-2 sm:py-3 rounded-full shadow-[4px_4px_0px_0px_#1F2937] sm:shadow-[6px_6px_0px_0px_#1F2937] hover:-translate-y-1 active:translate-y-1 active:shadow-[1px_1px_0px_0px_#1F2937] transition-all"
          >
            Main Menu
          </button>
        </div>
      )}
    </div>
  );
}
