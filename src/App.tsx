import React, { useState, useEffect, useRef } from 'react';
import GameCanvas, { GameCanvasRef } from './components/GameCanvas';
import { Difficulty, Category } from './utils/questions';
import { initAudio } from './utils/audio';

type GameStatus = 'menu' | 'playing' | 'gameover' | 'revive';

const CHARACTERS = [
  { id: '🐰', name: 'กระต่าย', price: 0, desc: 'สมดุล' },
  { id: '🐱', name: 'แมว', price: 0, desc: 'วิ่งเร็ว' },
  { id: '🐢', name: 'เต่า', price: 500, desc: 'มีโล่กันระเบิด' },
  { id: '🦄', name: 'ยูนิคอร์น', price: 1000, desc: 'กระโดดสองชั้น' },
  { id: '🐲', name: 'มังกร', price: 2000, desc: 'ลอยตัวได้นาน' },
  { id: '🐶', name: 'หมา', price: 300, desc: 'แม่เหล็กดูดเหรียญ' },
  { id: '🛸', name: 'UFO', price: 5000, desc: 'โบนัส x2' }
];

const THEMES = [
  { id: 'default', name: 'ทุ่งหญ้า', price: 0, desc: 'ฉากปกติ' },
  { id: 'forest', name: 'ป่ามืด', price: 1500, desc: 'ค้างคาว, แมงมุม' },
  { id: 'space', name: 'อวกาศ', price: 2000, desc: 'อุกกาบาต, จานบิน' },
];

const BUFF_PRICES = 50;
const REVIVE_PRICE = 500;

export default function App() {
  const [status, setStatus] = useState<GameStatus>('menu');
  const [character, setCharacter] = useState<string>('🐰');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [category, setCategory] = useState<Category>('math');
  const [lastScore, setLastScore] = useState<number>(0);
  const [earnedCoins, setEarnedCoins] = useState<number>(0);
  const [totalCoins, setTotalCoins] = useState<number>(0);
  const [unlockedChars, setUnlockedChars] = useState<string[]>(['🐰', '🐱']);
  const [unlockedThemes, setUnlockedThemes] = useState<string[]>(['default']);
  const [selectedTheme, setSelectedTheme] = useState<string>('default');
  
  const [activeBuff, setActiveBuff] = useState<string>('none');
  const [hasRevived, setHasRevived] = useState<boolean>(false);
  const [storeTab, setStoreTab] = useState<'chars'|'themes'>('chars');

  const canvasRef = useRef<GameCanvasRef>(null);

  useEffect(() => {
    const savedCoins = localStorage.getItem('jumpPopCoins');
    const savedChars = localStorage.getItem('jumpPopChars');
    const savedThemes = localStorage.getItem('jumpPopThemes');
    const savedTheme = localStorage.getItem('jumpPopSelectedTheme');
    if (savedCoins) setTotalCoins(parseInt(savedCoins));
    if (savedChars) setUnlockedChars(JSON.parse(savedChars));
    if (savedThemes) setUnlockedThemes(JSON.parse(savedThemes));
    if (savedTheme) setSelectedTheme(savedTheme);
  }, []);

  const saveProgress = (coins: number, uChars: string[], uThemes: string[], sTheme: string) => {
    localStorage.setItem('jumpPopCoins', coins.toString());
    localStorage.setItem('jumpPopChars', JSON.stringify(uChars));
    localStorage.setItem('jumpPopThemes', JSON.stringify(uThemes));
    localStorage.setItem('jumpPopSelectedTheme', sTheme);
  };

  const startGame = () => {
    initAudio();
    setHasRevived(false);
    setStatus('playing');
  };

  const unlockCharacter = (charId: string, price: number) => {
    if (totalCoins >= price && !unlockedChars.includes(charId)) {
      const newTotal = totalCoins - price;
      const newUnlocked = [...unlockedChars, charId];
      setTotalCoins(newTotal);
      setUnlockedChars(newUnlocked);
      setCharacter(charId);
      saveProgress(newTotal, newUnlocked, unlockedThemes, selectedTheme);
    }
  };

  const unlockTheme = (themeId: string, price: number) => {
    if (totalCoins >= price && !unlockedThemes.includes(themeId)) {
      const newTotal = totalCoins - price;
      const newUnlocked = [...unlockedThemes, themeId];
      setTotalCoins(newTotal);
      setUnlockedThemes(newUnlocked);
      setSelectedTheme(themeId);
      saveProgress(newTotal, unlockedChars, newUnlocked, themeId);
    }
  };

  const rollBuff = () => {
    if (totalCoins >= BUFF_PRICES && activeBuff === 'none') {
      const newTotal = totalCoins - BUFF_PRICES;
      setTotalCoins(newTotal);
      saveProgress(newTotal, unlockedChars, unlockedThemes, selectedTheme);
      
      const buffs = ['shield', 'heart', 'bonus_time'];
      const rBuff = buffs[Math.floor(Math.random() * buffs.length)];
      setActiveBuff(rBuff);
    }
  };

  const handleGameOver = (score: number) => {
    setLastScore(score);
    const multiplier = character === '🛸' ? 2 : 1;
    const coins = score * multiplier;
    setEarnedCoins(coins);
    
    if (!hasRevived && totalCoins >= REVIVE_PRICE) {
      setStatus('revive');
    } else {
      finalizeGameOver(coins);
    }
  };

  const finalizeGameOver = (coins: number) => {
    setStatus('gameover');
    const newTotal = totalCoins + coins;
    setTotalCoins(newTotal);
    saveProgress(newTotal, unlockedChars, unlockedThemes, selectedTheme);
    setActiveBuff('none'); // clear buff after game over
  };

  const doRevive = () => {
    const newTotal = totalCoins - REVIVE_PRICE;
    setTotalCoins(newTotal);
    saveProgress(newTotal, unlockedChars, unlockedThemes, selectedTheme);
    setHasRevived(true);
    setStatus('playing');
    if (canvasRef.current) {
        canvasRef.current.revive();
    }
  };

  const skipRevive = () => {
    finalizeGameOver(earnedCoins);
  };

  const renderBuffIcon = (b: string) => {
    if (b === 'shield') return '🛡️ เริ่มด้วยโล่';
    if (b === 'heart') return '❤️ เริ่มด้วย 6 หัวใจ';
    if (b === 'bonus_time') return '⏳ โบนัสไทม์นานขึ้น';
    return '';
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

          <h1 className="text-4xl sm:text-6xl md:text-7xl font-black text-[#3B82F6] tracking-tighter mb-1 sm:mb-2 drop-shadow-md">Jump & Pop!</h1>
          <p className="text-[#64748B] font-bold mb-6 sm:mb-8 text-sm sm:text-base">กระโดดป๊อป ตรรกะมหาสนุก</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mb-8 sm:mb-10 text-left">
            <div className="bg-[#EFF6FF] p-4 sm:p-6 rounded-2xl sm:rounded-3xl border-2 border-[#BFDBFE]">
              <label className="block font-black text-[#1E3A8A] mb-2 sm:mb-3 uppercase tracking-wider text-xs sm:text-sm">หมวดหมู่ (Category)</label>
              <div className="flex flex-col gap-2">
                {(['math', 'english', 'logic'] as Category[]).map(c => (
                  <button key={c} onClick={() => setCategory(c)} className={`px-4 py-2 sm:py-3 rounded-xl sm:rounded-2xl font-bold transition-all ${category === c ? 'bg-[#3B82F6] text-white shadow-md scale-105' : 'bg-white text-[#64748B] hover:bg-gray-50'}`}>
                    {c === 'math' ? '🔢 คณิตศาสตร์' : c === 'english' ? '🔤 ภาษาอังกฤษ' : '🧩 ตรรกะภาพ'}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="bg-[#FEF2F2] p-4 sm:p-6 rounded-2xl sm:rounded-3xl border-2 border-[#FECACA]">
              <label className="block font-black text-[#7F1D1D] mb-2 sm:mb-3 uppercase tracking-wider text-xs sm:text-sm">ระดับ (Difficulty)</label>
              <div className="flex flex-col gap-2">
                {(['easy', 'medium', 'hard'] as Difficulty[]).map(d => (
                  <button key={d} onClick={() => setDifficulty(d)} className={`px-4 py-2 sm:py-3 rounded-xl sm:rounded-2xl font-bold transition-all ${difficulty === d ? 'bg-[#EF4444] text-white shadow-md scale-105' : 'bg-white text-[#64748B] hover:bg-gray-50'}`}>
                    {d === 'easy' ? '⭐ ป.1' : d === 'medium' ? '⭐⭐ ป.2' : '⭐⭐⭐ ป.3'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-gray-50 p-4 sm:p-6 rounded-2xl sm:rounded-3xl mb-8 sm:mb-10 border-2 border-gray-200">
            <div className="flex justify-center gap-4 mb-4">
              <button onClick={() => setStoreTab('chars')} className={`font-black text-sm sm:text-base px-4 py-2 rounded-full ${storeTab === 'chars' ? 'bg-[#3B82F6] text-white' : 'bg-gray-200 text-gray-500'}`}>ตัวละคร</button>
              <button onClick={() => setStoreTab('themes')} className={`font-black text-sm sm:text-base px-4 py-2 rounded-full ${storeTab === 'themes' ? 'bg-[#10B981] text-white' : 'bg-gray-200 text-gray-500'}`}>ฉากหลัง</button>
            </div>

            {storeTab === 'chars' && (
              <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
                {CHARACTERS.map(char => {
                  const isUnlocked = unlockedChars.includes(char.id);
                  const isSelected = character === char.id;
                  return (
                    <div key={char.id} className="flex flex-col items-center">
                      <button
                        onClick={() => {
                          if (isUnlocked) setCharacter(char.id);
                          else unlockCharacter(char.id, char.price);
                        }}
                        className={`text-3xl sm:text-5xl w-14 h-14 sm:w-20 sm:h-20 flex flex-col items-center justify-center rounded-xl sm:rounded-2xl transition-transform border-2 sm:border-4 ${
                          isSelected ? 'bg-white border-[#3B82F6] scale-110 shadow-[2px_2px_0px_0px_#1E3A8A] sm:shadow-[4px_4px_0px_0px_#1E3A8A] z-10' 
                            : isUnlocked ? 'bg-gray-50 border-gray-200 hover:border-[#93C5FD] hover:-translate-y-1'
                            : 'bg-gray-200 border-gray-300 opacity-60 grayscale hover:grayscale-0'
                        }`}
                      >
                        {char.id}
                      </button>
                      {isSelected ? (
                        <span className="text-[9px] sm:text-[10px] font-bold text-[#3B82F6] mt-2">{char.name}</span>
                      ) : isUnlocked ? (
                        <span className="text-[9px] sm:text-[10px] font-bold text-[#10B981] mt-2">Unlocked<br/><span className="text-gray-500 font-normal">{char.desc}</span></span>
                      ) : (
                        <div className="bg-[#FBBF24] text-[#78350F] text-[9px] sm:text-xs font-black px-2 py-0.5 rounded-full mt-2 flex items-center gap-1 border border-[#B45309]">
                          🪙 {char.price}<br/>
                          <span className="text-[8px] sm:text-[9px] font-normal">{char.desc}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {storeTab === 'themes' && (
              <div className="flex flex-wrap justify-center gap-4">
                {THEMES.map(t => {
                  const isUnlocked = unlockedThemes.includes(t.id);
                  const isSelected = selectedTheme === t.id;
                  return (
                    <div key={t.id} className="flex flex-col items-center">
                      <button
                        onClick={() => {
                          if (isUnlocked) {
                            setSelectedTheme(t.id);
                            saveProgress(totalCoins, unlockedChars, unlockedThemes, t.id);
                          } else {
                            unlockTheme(t.id, t.price);
                          }
                        }}
                        className={`text-xl sm:text-3xl w-24 h-16 sm:w-32 sm:h-20 flex flex-col items-center justify-center rounded-xl sm:rounded-2xl transition-transform border-2 sm:border-4 ${
                          isSelected ? 'bg-white border-[#10B981] scale-110 shadow-[2px_2px_0px_0px_#065F46] sm:shadow-[4px_4px_0px_0px_#065F46] z-10' 
                            : isUnlocked ? 'bg-gray-50 border-gray-200 hover:border-[#6EE7B7] hover:-translate-y-1'
                            : 'bg-gray-200 border-gray-300 opacity-60 grayscale hover:grayscale-0'
                        }`}
                      >
                        {t.id === 'default' ? '🌳' : t.id === 'forest' ? '🌲🌙' : '🪐✨'}
                      </button>
                      {isSelected ? (
                        <span className="text-[9px] sm:text-[10px] font-bold text-[#10B981] mt-2">{t.name}</span>
                      ) : isUnlocked ? (
                        <span className="text-[9px] sm:text-[10px] font-bold text-[#10B981] mt-2">Unlocked<br/><span className="text-gray-500 font-normal">{t.desc}</span></span>
                      ) : (
                        <div className="bg-[#FBBF24] text-[#78350F] text-[9px] sm:text-xs font-black px-2 py-0.5 rounded-full mt-2 flex items-center gap-1 border border-[#B45309] text-center">
                          <div>🪙 {t.price}<br/><span className="text-[8px] sm:text-[9px] font-normal block max-w-[80px] leading-tight">{t.desc}</span></div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="bg-[#FFFBEB] p-4 sm:p-6 rounded-2xl sm:rounded-3xl border-2 border-[#FDE68A] mb-8">
            <h3 className="font-black text-[#D97706] mb-3 uppercase tracking-wider text-sm sm:text-base">Gacha Buff (สุ่มไอเทมก่อนเริ่มเกม)</h3>
            {activeBuff === 'none' ? (
              <button onClick={rollBuff} className={`bg-gradient-to-r from-[#F59E0B] to-[#D97706] text-white font-black text-sm sm:text-lg px-6 py-3 rounded-full border-b-4 border-[#92400E] hover:-translate-y-1 active:translate-y-0 active:border-b-0 transition-all ${totalCoins < BUFF_PRICES ? 'opacity-50 cursor-not-allowed' : 'shadow-lg hover:shadow-xl'}`}>
                สุ่มไอเทม (🪙 50)
              </button>
            ) : (
              <div className="inline-block bg-white border-2 border-[#10B981] rounded-full px-6 py-3 shadow-md animate-bounce">
                <span className="font-black text-[#10B981] text-sm sm:text-lg">{renderBuffIcon(activeBuff)}</span>
              </div>
            )}
          </div>

          <button 
            onClick={startGame}
            className="w-full bg-[#10B981] text-white font-black text-2xl sm:text-3xl py-4 sm:py-6 rounded-2xl sm:rounded-3xl border-b-[6px] sm:border-b-[8px] border-[#047857] shadow-[0_8px_0px_0px_rgba(4,120,87,0.5)] hover:-translate-y-1 hover:shadow-[0_12px_0px_0px_rgba(4,120,87,0.5)] active:translate-y-2 active:border-b-0 active:shadow-none transition-all uppercase tracking-widest"
          >
            Start Game!
          </button>
        </div>
      )}

      {(status === 'playing' || status === 'revive') && (
        <div className="fixed inset-0 w-full h-full bg-black">
          <GameCanvas 
            ref={canvasRef}
            character={character} 
            difficulty={difficulty} 
            category={category}
            activeBuff={activeBuff}
            theme={selectedTheme}
            onGameOver={handleGameOver}
            onScoreUpdate={() => {}}
          />
          
          {status === 'revive' && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
               <div className="bg-white p-8 rounded-[3rem] border-4 border-[#3B82F6] text-center max-w-sm w-full animate-in zoom-in-50 duration-300">
                  <h2 className="text-3xl font-black text-[#1F2937] mb-2">Game Over!</h2>
                  <p className="text-gray-500 mb-6 font-bold">คุณแพ้แล้ว อยากสู้ต่อจากจุดเดิมไหม?</p>
                  
                  <button 
                    onClick={doRevive}
                    disabled={totalCoins < REVIVE_PRICE}
                    className={`w-full bg-[#FBBF24] text-[#78350F] font-black text-2xl py-4 rounded-2xl border-b-[6px] border-[#B45309] transition-all mb-4 ${totalCoins < REVIVE_PRICE ? 'opacity-50' : 'hover:-translate-y-1 active:translate-y-1 active:border-b-0'}`}
                  >
                    ชุบชีวิต (🪙 {REVIVE_PRICE})
                  </button>
                  <button onClick={skipRevive} className="w-full bg-gray-200 text-gray-600 font-black text-lg py-3 rounded-2xl hover:bg-gray-300 transition-colors">
                    ยอมแพ้ รับคะแนน
                  </button>
               </div>
            </div>
          )}
        </div>
      )}

      {status === 'gameover' && (
        <div className="bg-white p-6 sm:p-10 md:p-12 rounded-[2rem] sm:rounded-[3rem] border-2 sm:border-4 border-[#3B82F6] shadow-[8px_8px_0px_0px_#1E3A8A] sm:shadow-[12px_12px_0px_0px_#1E3A8A] max-w-lg w-full text-center relative z-10 m-2">
          
          <h2 className="text-3xl sm:text-4xl font-black text-[#1F2937] mb-1 sm:mb-2">สรุปผลการเล่น!</h2>
          <p className="text-[#EF4444] font-bold mb-4 sm:mb-6 text-sm sm:text-base">คะแนน: {lastScore}</p>
          
          <div className="bg-[#FBBF24] border-2 sm:border-4 border-[#B45309] rounded-xl sm:rounded-2xl py-6 sm:py-8 mb-6 sm:mb-8 text-[#78350F] shadow-[4px_4px_0px_0px_#B45309]">
            <p className="text-[10px] sm:text-xs font-black uppercase tracking-widest mb-2">เงินที่ได้รับรวม (Coins)</p>
            <p className="text-5xl sm:text-6xl font-black">+{earnedCoins} 🪙</p>
            <p className="text-xs font-bold mt-2">ยอดเงินปัจจุบัน: {totalCoins} 🪙</p>
          </div>
          
          <button 
            onClick={() => setStatus('menu')}
            className="w-full bg-[#3B82F6] text-white font-black text-lg sm:text-xl py-3 sm:py-4 rounded-xl sm:rounded-2xl border-b-[4px] sm:border-b-[6px] border-[#1E3A8A] hover:-translate-y-1 hover:shadow-lg active:translate-y-2 active:border-b-0 transition-all uppercase tracking-widest"
          >
            Play Again
          </button>
        </div>
      )}

    </div>
  );
}
