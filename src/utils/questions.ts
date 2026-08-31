export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Question {
  text: string;
  correctAnswer: string;
  wrongAnswers: string[];
}

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(array: any[]) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function generateWrongNumber(correct: number, offsetMax: number = 5): string[] {
    const wrongs = new Set<number>();
    while (wrongs.size < 3) {
        const wrong = correct + randInt(-offsetMax, offsetMax);
        if (wrong !== correct && wrong >= 0) {
            wrongs.add(wrong);
        }
    }
    return Array.from(wrongs).map(String);
}

export function generateQuestion(difficulty: Difficulty): Question {
  const r = Math.random();
  if (difficulty === 'easy') {
    // Grade 1-2: simple math, even/odd
    if (r < 0.33) {
      const a = randInt(1, 9);
      const b = randInt(1, 9);
      return {
        text: `${a} + ${b} = ?`,
        correctAnswer: String(a + b),
        wrongAnswers: generateWrongNumber(a + b, 3)
      };
    } else if (r < 0.66) {
      const a = randInt(5, 15);
      const b = randInt(1, a - 1);
      return {
        text: `${a} - ${b} = ?`,
        correctAnswer: String(a - b),
        wrongAnswers: generateWrongNumber(a - b, 3)
      };
    } else {
        const evens = [2, 4, 6, 8, 10, 12, 14];
        const odds = [1, 3, 5, 7, 9, 11, 13];
        const correct = evens[randInt(0, evens.length - 1)];
        const wrongs = shuffle(odds).slice(0, 3).map(String);
        return {
            text: `เลขคู่คือเลขใด?`,
            correctAnswer: String(correct),
            wrongAnswers: wrongs
        }
    }
  } else if (difficulty === 'medium') {
    // Grade 3-4: missing number, multiplication
    if (r < 0.33) {
        const a = randInt(2, 9);
        const b = randInt(2, 9);
        return {
            text: `${a} x ${b} = ?`,
            correctAnswer: String(a * b),
            wrongAnswers: generateWrongNumber(a * b, 10)
        }
    } else if (r < 0.66) {
        const ans = randInt(5, 20);
        const a = randInt(ans + 1, 30);
        return {
            text: `${a} - ? = ${a - ans}`,
            correctAnswer: String(ans),
            wrongAnswers: generateWrongNumber(ans, 5)
        }
    } else {
        const val = randInt(1, 9) * 10000 + randInt(0, 9999);
        const strVal = val.toLocaleString();
        return {
            text: `เลขหลักหมื่นของ ${strVal}`,
            correctAnswer: String(Math.floor(val / 10000)),
            wrongAnswers: generateWrongNumber(Math.floor(val / 10000), 4)
        }
    }
  } else {
    // Grade 5-6: order of operations, logic
    if (r < 0.33) {
        const a = randInt(10, 50);
        const b = randInt(2, 10);
        const c = randInt(2, 5);
        // Ensure (a + b) is divisible by c
        const bAdj = c - (a % c);
        const bFinal = (bAdj === 0) ? c : bAdj;
        const total = a + bFinal;
        return {
            text: `(${a} + ${bFinal}) ÷ ${c} = ?`,
            correctAnswer: String(total / c),
            wrongAnswers: generateWrongNumber(total / c, 5)
        }
    } else if (r < 0.66) {
        const num = randInt(2, 8);
        return {
            text: `เลขฐานสองของ ${num}`,
            correctAnswer: num.toString(2),
            wrongAnswers: [
                (num - 1).toString(2),
                (num + 1).toString(2),
                (num + 2).toString(2)
            ]
        }
    } else {
        const val = randInt(100000, 999999);
        const strVal = val.toLocaleString();
        const hundredsStr = String(val);
        const digit = hundredsStr[hundredsStr.length - 3];
        return {
            text: `เลขโดดในหลักร้อยของ ${strVal}`,
            correctAnswer: digit,
            wrongAnswers: generateWrongNumber(Number(digit), 4).map(s => Math.abs(Number(s) % 10).toString()) // Ensure 0-9
        }
    }
  }
}
