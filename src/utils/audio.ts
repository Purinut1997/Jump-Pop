// Simple sound synthesizer using Web Audio API

let audioCtx: AudioContext | null = null;
let isBgmPlaying = false;
let bgmIntervalId: number | null = null;

export const initAudio = () => {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
};

const checkResume = () => {
    if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
}

// BGM Scheduler - Cute, happy chord progression arpeggiated
const bgmNotes = [
    392.00, 523.25, 392.00, 329.63, // G C G E
    349.23, 440.00, 349.23, 261.63, // F A F C
    392.00, 523.25, 392.00, 329.63, // G C G E
    392.00, 493.88, 587.33, 523.25  // G B D C
];
let currentNoteIndex = 0;
let nextNoteTime = 0;

function scheduleNote(freq: number, time: number) {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    // Low-pass filter for a softer, cuter sound
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1000;
    
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    
    osc.type = 'sine'; // Sine wave is very cute and soft
    osc.frequency.value = freq;
    
    // Pluck envelope - very quiet so it stays in background
    gain.gain.setValueAtTime(0.05, time); 
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.2);
    
    osc.start(time);
    osc.stop(time + 0.25);
}

function bgmScheduler() {
    if (!audioCtx || !isBgmPlaying) return;
    
    // schedule notes up to 0.1 seconds ahead
    while (nextNoteTime < audioCtx.currentTime + 0.1) {
        scheduleNote(bgmNotes[currentNoteIndex], nextNoteTime);
        currentNoteIndex = (currentNoteIndex + 1) % bgmNotes.length;
        nextNoteTime += 0.25; // 4 notes per second (120 BPM 8th notes)
    }
    
    bgmIntervalId = window.setTimeout(bgmScheduler, 25);
}

export const toggleBGM = (play: boolean) => {
    initAudio();
    checkResume();
    if (play && !isBgmPlaying) {
        isBgmPlaying = true;
        if (audioCtx) {
            nextNoteTime = audioCtx.currentTime + 0.1;
        }
        bgmScheduler();
    } else if (!play && isBgmPlaying) {
        isBgmPlaying = false;
        if (bgmIntervalId !== null) {
            clearTimeout(bgmIntervalId);
            bgmIntervalId = null;
        }
    }
}

export const playJumpSound = () => {
  initAudio();
  checkResume();
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.type = 'sine';
  osc.frequency.setValueAtTime(300, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(600, audioCtx.currentTime + 0.1);
  gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.1);
};

export const playPopSound = () => {
  initAudio();
  checkResume();
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(800, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.1);
  gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.1);
};

export const playWrongSound = () => {
  initAudio();
  checkResume();
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(150, audioCtx.currentTime);
  osc.frequency.linearRampToValueAtTime(100, audioCtx.currentTime + 0.3);
  gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
  gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.3);
};

