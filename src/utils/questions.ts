export type Difficulty = 'easy' | 'medium' | 'hard';
export type Category = 'math' | 'english' | 'logic';

export interface Question {
  text: string;
  correctAnswer: string;
  wrongAnswers: string[];
}

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(array: any[]) {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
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

// -------------------------------------------------------------
// ENGLISH VOCABULARY (50 Words per level)
// -------------------------------------------------------------
const vocabEasy = [
  { e: "Cat", t: "แมว" }, { e: "Dog", t: "หมา" }, { e: "Pig", t: "หมู" }, { e: "Ant", t: "มด" }, { e: "Bat", t: "ค้างคาว" },
  { e: "Rat", t: "หนู" }, { e: "Cow", t: "วัว" }, { e: "Fox", t: "หมาจิ้งจอก" }, { e: "Boy", t: "เด็กผู้ชาย" }, { e: "Girl", t: "เด็กผู้หญิง" },
  { e: "Man", t: "ผู้ชาย" }, { e: "Mom", t: "แม่" }, { e: "Dad", t: "พ่อ" }, { e: "Sun", t: "พระอาทิตย์" }, { e: "Sky", t: "ท้องฟ้า" },
  { e: "Red", t: "สีแดง" }, { e: "Car", t: "รถยนต์" }, { e: "Bus", t: "รถบัส" }, { e: "Pen", t: "ปากกา" }, { e: "Bag", t: "กระเป๋า" },
  { e: "Book", t: "หนังสือ" }, { e: "Cup", t: "ถ้วย" }, { e: "Hat", t: "หมวก" }, { e: "One", t: "หนึ่ง" }, { e: "Two", t: "สอง" },
  { e: "Three", t: "สาม" }, { e: "Four", t: "สี่" }, { e: "Five", t: "ห้า" }, { e: "Six", t: "หก" }, { e: "Seven", t: "เจ็ด" },
  { e: "Eight", t: "แปด" }, { e: "Nine", t: "เก้า" }, { e: "Ten", t: "สิบ" }, { e: "Eye", t: "ตา" }, { e: "Ear", t: "หู" },
  { e: "Nose", t: "จมูก" }, { e: "Leg", t: "ขา" }, { e: "Arm", t: "แขน" }, { e: "Hand", t: "มือ" }, { e: "Foot", t: "เท้า" },
  { e: "Head", t: "หัว" }, { e: "Fish", t: "ปลา" }, { e: "Bird", t: "นก" }, { e: "Tree", t: "ต้นไม้" }, { e: "Moon", t: "พระจันทร์" },
  { e: "Star", t: "ดาว" }, { e: "Blue", t: "สีฟ้า" }, { e: "Pink", t: "สีชมพู" }, { e: "Green", t: "สีเขียว" }, { e: "Black", t: "สีดำ" }
];

const vocabMed = [
  { e: "Apple", t: "แอปเปิ้ล" }, { e: "Orange", t: "ส้ม" }, { e: "Banana", t: "กล้วย" }, { e: "Mango", t: "มะม่วง" }, { e: "Grape", t: "องุ่น" },
  { e: "Water", t: "น้ำ" }, { e: "Milk", t: "นม" }, { e: "Juice", t: "น้ำผลไม้" }, { e: "Food", t: "อาหาร" }, { e: "Rice", t: "ข้าว" },
  { e: "House", t: "บ้าน" }, { e: "Door", t: "ประตู" }, { e: "Window", t: "หน้าต่าง" }, { e: "Table", t: "โต๊ะ" }, { e: "Chair", t: "เก้าอี้" },
  { e: "School", t: "โรงเรียน" }, { e: "Teacher", t: "ครู" }, { e: "Student", t: "นักเรียน" }, { e: "Desk", t: "โต๊ะเรียน" }, { e: "Room", t: "ห้อง" },
  { e: "Happy", t: "มีความสุข" }, { e: "Sad", t: "เศร้า" }, { e: "Good", t: "ดี" }, { e: "Bad", t: "แย่" }, { e: "Big", t: "ใหญ่" },
  { e: "Small", t: "เล็ก" }, { e: "Tall", t: "สูง" }, { e: "Short", t: "เตี้ย" }, { e: "Fast", t: "เร็ว" }, { e: "Slow", t: "ช้า" },
  { e: "Hot", t: "ร้อน" }, { e: "Cold", t: "เย็น" }, { e: "Rain", t: "ฝน" }, { e: "Wind", t: "ลม" }, { e: "Snow", t: "หิมะ" },
  { e: "Monday", t: "วันจันทร์" }, { e: "Tuesday", t: "วันอังคาร" }, { e: "Sunday", t: "วันอาทิตย์" }, { e: "White", t: "สีขาว" }, { e: "Yellow", t: "สีเหลือง" },
  { e: "Brown", t: "สีน้ำตาล" }, { e: "Purple", t: "สีม่วง" }, { e: "Tiger", t: "เสือ" }, { e: "Lion", t: "สิงโต" }, { e: "Zebra", t: "ม้าลาย" },
  { e: "Monkey", t: "ลิง" }, { e: "Snake", t: "งู" }, { e: "Bear", t: "หมี" }, { e: "Long", t: "ยาว" }, { e: "Pencil", t: "ดินสอ" }
];

const vocabHard = [
  { e: "Beautiful", t: "สวยงาม" }, { e: "Ugly", t: "น่าเกลียด" }, { e: "Smart", t: "ฉลาด" }, { e: "Stupid", t: "โง่" }, { e: "Brave", t: "กล้าหาญ" },
  { e: "Scared", t: "หวาดกลัว" }, { e: "Dangerous", t: "อันตราย" }, { e: "Safe", t: "ปลอดภัย" }, { e: "Doctor", t: "หมอ" }, { e: "Nurse", t: "พยาบาล" },
  { e: "Police", t: "ตำรวจ" }, { e: "Soldier", t: "ทหาร" }, { e: "Farmer", t: "ชาวนา" }, { e: "Singer", t: "นักร้อง" }, { e: "Hospital", t: "โรงพยาบาล" },
  { e: "Market", t: "ตลาด" }, { e: "Temple", t: "วัด" }, { e: "Bank", t: "ธนาคาร" }, { e: "Airport", t: "สนามบิน" }, { e: "January", t: "มกราคม" },
  { e: "February", t: "กุมภาพันธ์" }, { e: "March", t: "มีนาคม" }, { e: "April", t: "เมษายน" }, { e: "Always", t: "เสมอ" }, { e: "Never", t: "ไม่เคย" },
  { e: "Sometimes", t: "บางครั้ง" }, { e: "Morning", t: "ตอนเช้า" }, { e: "Evening", t: "ตอนเย็น" }, { e: "Afternoon", t: "ตอนบ่าย" }, { e: "Breakfast", t: "อาหารเช้า" },
  { e: "Lunch", t: "อาหารกลางวัน" }, { e: "Dinner", t: "อาหารเย็น" }, { e: "Science", t: "วิทยาศาสตร์" }, { e: "Math", t: "คณิตศาสตร์" }, { e: "English", t: "ภาษาอังกฤษ" },
  { e: "History", t: "ประวัติศาสตร์" }, { e: "Guitar", t: "กีตาร์" }, { e: "Piano", t: "เปียโน" }, { e: "Soccer", t: "ฟุตบอล" }, { e: "Tennis", t: "เทนนิส" },
  { e: "Bicycle", t: "จักรยาน" }, { e: "Airplane", t: "เครื่องบิน" }, { e: "Train", t: "รถไฟ" }, { e: "Ship", t: "เรือ" }, { e: "Ocean", t: "มหาสมุทร" },
  { e: "Mountain", t: "ภูเขา" }, { e: "Forest", t: "ป่าไม้" }, { e: "Desert", t: "ทะเลทราย" }, { e: "River", t: "แม่น้ำ" }, { e: "Island", t: "เกาะ" }
];


export function generateQuestion(category: Category, difficulty: Difficulty): Question {
  // =========================================================
  // 1. ENGLISH (คำศัพท์) - ป.1 ถึง ป.3
  // =========================================================
  if (category === 'english') {
      const vocabList = difficulty === 'easy' ? vocabEasy : difficulty === 'medium' ? vocabMed : vocabHard;
      const q = vocabList[randInt(0, vocabList.length - 1)];
      
      // Randomly select 3 wrong answers from the same difficulty level
      const wrongList = vocabList.filter(v => v.t !== q.t).map(v => v.t);
      const wrongAnswers = shuffle(wrongList).slice(0, 3);
      
      return { text: q.e, correctAnswer: q.t, wrongAnswers };
  }
  
  // =========================================================
  // 2. LOGIC (ตรรกะจับคู่ และอนุกรม) - ป.1 ถึง ป.3
  // =========================================================
  if (category === 'logic') {
      if (difficulty === 'easy') {
          // ป.1: อนุกรมรูปภาพสลับ, นับเลขง่ายๆ
          const r = randInt(1, 2);
          if (r === 1) {
              const emojis = ['🍎','🍌','🍇','🍉','🍓','🐶','🐱','🐭','🐰','🦊'];
              const a = emojis[randInt(0, emojis.length-1)];
              let b = emojis[randInt(0, emojis.length-1)];
              while(a === b) b = emojis[randInt(0, emojis.length-1)];
              const wrongs = emojis.filter(e => e !== b && e !== a);
              return { 
                  text: `${a}, ${b}, ${a}, ?`, 
                  correctAnswer: b, 
                  wrongAnswers: shuffle(wrongs).slice(0, 3) 
              };
          } else {
              const start = randInt(1, 5);
              return { 
                  text: `${start}, ${start+1}, ${start+2}, ?`, 
                  correctAnswer: String(start+3), 
                  wrongAnswers: generateWrongNumber(start+3, 3) 
              };
          }
      } else if (difficulty === 'medium') {
          // ป.2: นับเพิ่ม/ลด ทีละ 2, 5, 10 หรือ วันในสัปดาห์
          const r = randInt(1, 3);
          if (r === 1) {
              const skip = randInt(2, 5);
              const start = randInt(2, 10);
              const ans = start + skip * 3;
              return { 
                  text: `${start}, ${start+skip}, ${start+skip*2}, ?`, 
                  correctAnswer: String(ans), 
                  wrongAnswers: generateWrongNumber(ans, 4) 
              };
          } else if (r === 2) {
              const start = randInt(10, 20);
              const ans = start - 3;
              return { 
                  text: `${start}, ${start-1}, ${start-2}, ?`, 
                  correctAnswer: String(ans), 
                  wrongAnswers: generateWrongNumber(ans, 3) 
              };
          } else {
              const days = ['จันทร์','อังคาร','พุธ','พฤหัสบดี','ศุกร์','เสาร์','อาทิตย์'];
              const start = randInt(0, 3);
              const wrongs = days.filter(d => d !== days[start+3]);
              return { 
                  text: `${days[start]}, ${days[start+1]}, ${days[start+2]}, ?`, 
                  correctAnswer: days[start+3], 
                  wrongAnswers: shuffle(wrongs).slice(0,3) 
              };
          }
      } else {
          // ป.3: อนุกรมลดลงทีละเยอะๆ, ลำดับตัวอักษร, เดือน
          const r = randInt(1, 3);
          if (r === 1) {
              const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
              const start = randInt(0, 15);
              const skip = randInt(1, 2);
              const ans = alpha[start + skip * 3];
              const wrongs = [alpha[start + skip * 4], alpha[start + skip * 3 - 1] || 'Z', alpha[start + skip * 3 + 1] || 'Y'];
              return { 
                  text: `${alpha[start]}, ${alpha[start+skip]}, ${alpha[start+skip*2]}, ?`, 
                  correctAnswer: ans, 
                  wrongAnswers: wrongs 
              };
          } else if (r === 2) {
              const skip = randInt(2, 5);
              const start = randInt(50, 90);
              const ans = start - skip * 3;
              return { 
                  text: `${start}, ${start-skip}, ${start-skip*2}, ?`, 
                  correctAnswer: String(ans), 
                  wrongAnswers: generateWrongNumber(ans, 5) 
              };
          } else {
              const months = ['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
              const start = randInt(0, 8);
              const wrongs = months.filter(m => m !== months[start+3]);
              return { 
                  text: `${months[start]}, ${months[start+1]}, ${months[start+2]}, ?`, 
                  correctAnswer: months[start+3], 
                  wrongAnswers: shuffle(wrongs).slice(0,3) 
              };
          }
      }
  }

  // =========================================================
  // 3. MATH (คณิตคิดเร็ว) - ป.1 ถึง ป.3
  // =========================================================
  if (difficulty === 'easy') {
    // ป.1: บวก ลบ เลขไม่เกิน 20
    const type = randInt(1, 2);
    if (type === 1) {
        const a = randInt(1, 10);
        const b = randInt(1, 9);
        return { text: `${a} + ${b} = ?`, correctAnswer: String(a + b), wrongAnswers: generateWrongNumber(a + b, 3) };
    } else {
        const a = randInt(5, 20);
        const b = randInt(1, a - 1);
        return { text: `${a} - ${b} = ?`, correctAnswer: String(a - b), wrongAnswers: generateWrongNumber(a - b, 3) };
    }
  } else if (difficulty === 'medium') {
    // ป.2: บวก ลบ เลขไม่เกิน 100 และ คูณแม่ 2-5
    const type = randInt(1, 3);
    if (type === 1) {
        const a = randInt(10, 50);
        const b = randInt(10, 49);
        return { text: `${a} + ${b} = ?`, correctAnswer: String(a + b), wrongAnswers: generateWrongNumber(a + b, 10) };
    } else if (type === 2) {
        const a = randInt(20, 99);
        const b = randInt(5, a - 1);
        return { text: `${a} - ${b} = ?`, correctAnswer: String(a - b), wrongAnswers: generateWrongNumber(a - b, 10) };
    } else {
        const a = randInt(2, 5);
        const b = randInt(2, 9);
        return { text: `${a} x ${b} = ?`, correctAnswer: String(a * b), wrongAnswers: generateWrongNumber(a * b, 5) };
    }
  } else {
    // ป.3: บวก ลบ ไม่เกิน 1000, คูณแม่ 6-12, หารลงตัว
    const type = randInt(1, 4);
    if (type === 1) {
        const a = randInt(100, 500);
        const b = randInt(100, 499);
        return { text: `${a} + ${b} = ?`, correctAnswer: String(a + b), wrongAnswers: generateWrongNumber(a + b, 20) };
    } else if (type === 2) {
        const a = randInt(200, 999);
        const b = randInt(50, a - 1);
        return { text: `${a} - ${b} = ?`, correctAnswer: String(a - b), wrongAnswers: generateWrongNumber(a - b, 20) };
    } else if (type === 3) {
        const a = randInt(6, 12);
        const b = randInt(2, 12);
        return { text: `${a} x ${b} = ?`, correctAnswer: String(a * b), wrongAnswers: generateWrongNumber(a * b, 10) };
    } else {
        const b = randInt(2, 10);
        const ans = randInt(2, 12);
        const a = b * ans;
        return { text: `${a} ÷ ${b} = ?`, correctAnswer: String(ans), wrongAnswers: generateWrongNumber(ans, 4) };
    }
  }
}
