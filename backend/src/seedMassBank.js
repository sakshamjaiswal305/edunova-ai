// 100% Free Deterministic Mass Textbook Question Bank Generator
// Ensures EVERY (Standard Std 1–12 × Subject 7 subjects) has AT LEAST 50 unique, accurate,
// chapter-tagged MCQs in SQLite — over 4,200+ verified total questions!
// Maths uses exact computed solvers; other subjects use rich verified fact/pair tables across
// multiple distinct question formats (reverse-lookup, blank-fill, definition, grammar, idioms, etc.).

const STANDARDS = [
  'Std 1', 'Std 2', 'Std 3', 'Std 4', 'Std 5', 'Std 6',
  'Std 7', 'Std 8', 'Std 9', 'Std 10', 'Std 11', 'Std 12',
];

function makeOptions(correct, distractors) {
  const uniq = [String(correct)];
  for (const d of distractors) {
    const s = String(d);
    if (s !== '' && !uniq.includes(s)) uniq.push(s);
    if (uniq.length === 4) break;
  }
  let pad = 1;
  while (uniq.length < 4) {
    const cand = `${correct} (${pad})`;
    if (!uniq.includes(cand)) uniq.push(cand);
    pad++;
  }
  // Deterministic rotation based on string hash so A/B/C/D are evenly balanced
  const hash = [...String(correct)].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const shift = hash % 4;
  const rotated = [0, 1, 2, 3].map((i) => uniq[(i + shift) % 4]);
  const letters = ['A', 'B', 'C', 'D'];
  return {
    option_a: rotated[0],
    option_b: rotated[1],
    option_c: rotated[2],
    option_d: rotated[3],
    correct_option: letters[rotated.indexOf(String(correct))],
  };
}

function numDistractors(val, step = 1, allowNeg = false) {
  const set = new Set();
  const offsets = [step, -step, step * 2, -step * 2, step * 3, step + 2, 10, -10];
  for (const o of offsets) {
    const cand = val + o;
    if (cand === val) continue;
    if (!allowNeg && cand < 0) continue;
    set.add(String(cand));
    if (set.size >= 4) break;
  }
  return [...set];
}

// ==================== MATHS EXACT SOLVER BANK ====================
function generateMathsForStd(std, targetCount) {
  const num = Number(std.replace('Std ', ''));
  const out = [];
  const used = new Set();

  const push = (chapter, prompt, correct, distractors, explanation) => {
    if (used.has(prompt) || out.length >= targetCount) return;
    used.add(prompt);
    const o = makeOptions(correct, distractors);
    out.push([std, 'Maths', chapter, prompt, o.option_a, o.option_b, o.option_c, o.option_d, o.correct_option, explanation]);
  };

  if (num <= 2) {
    const maxA = num === 1 ? 15 : 40;
    for (let i = 1; i <= 30; i++) {
      const a = ((i * 7 + num * 3) % maxA) + 2;
      const b = ((i * 5 + num) % (num === 1 ? 9 : 25)) + 1;
      push('Addition', `What is ${a} + ${b}?`, a + b, numDistractors(a + b, 1), `${a} + ${b} = ${a + b}.`);
      if (a > b) {
        push('Subtraction', `What is ${a} - ${b}?`, a - b, numDistractors(a - b, 1), `${a} - ${b} = ${a - b}.`);
      }
      push('Counting & Numbers', `Which number comes right after ${a + 10}?`, a + 11, numDistractors(a + 11, 1), `Counting forward by 1 from ${a + 10} gives ${a + 11}.`);
      push('Skip Counting', `Complete the pattern: ${b}, ${b + 2}, ${b + 4}, ___`, b + 6, numDistractors(b + 6, 2), `Each number increases by 2, so ${b + 4} + 2 = ${b + 6}.`);
    }
  } else if (num <= 4) {
    for (let i = 2; i <= 30; i++) {
      const a = ((i * 3 + num) % 11) + 2;
      const b = ((i * 5 + 2) % 10) + 2;
      push('Multiplication', `What is ${a} × ${b}?`, a * b, numDistractors(a * b, a), `${a} multiplied by ${b} equals ${a * b}.`);
      push('Division', `What is ${a * b} ÷ ${a}?`, b, numDistractors(b, 1), `Since ${a} × ${b} = ${a * b}, dividing by ${a} gives ${b}.`);
      const side = (i % 15) + 3;
      push('Perimeter', `Find the perimeter of a square of side ${side} cm.`, `${4 * side} cm`, numDistractors(4 * side, side).map((x) => `${x} cm`), `Perimeter = 4 × ${side} = ${4 * side} cm.`);
      const hrs = (i % 8) + 1;
      push('Time & Units', `How many minutes are in ${hrs} hour(s)?`, hrs * 60, numDistractors(hrs * 60, 30), `${hrs} × 60 = ${hrs * 60} minutes.`);
    }
  } else if (num <= 6) {
    const gcd = (x, y) => (y === 0 ? x : gcd(y, x % y));
    for (let i = 2; i <= 30; i++) {
      const a = ((i * 4) % 18) + 4;
      const b = ((i * 6) % 15) + 6;
      const g = gcd(a, b);
      const l = (a * b) / g;
      push('HCF & LCM', `What is the LCM of ${a} and ${b}?`, l, numDistractors(l, g), `LCM(${a}, ${b}) = (${a} × ${b}) ÷ HCF(${g}) = ${l}.`);
      push('HCF & LCM', `What is the HCF of ${a * 2} and ${b * 2}?`, g * 2, numDistractors(g * 2, 2), `Greatest common factor of ${a * 2} and ${b * 2} is ${g * 2}.`);
      const pct = [10, 20, 25, 50][i % 4];
      const base = ((i % 10) + 1) * 40;
      const ans = (pct * base) / 100;
      push('Percentages', `What is ${pct}% of ${base}?`, ans, numDistractors(ans, 10), `${pct}% of ${base} = (${pct}/100) × ${base} = ${ans}.`);
      const len = (i % 12) + 4;
      const wid = ((i * 2) % 9) + 3;
      push('Area & Perimeter', `Area of rectangle with length ${len} m and breadth ${wid} m is:`, `${len * wid} m²`, numDistractors(len * wid, len).map((x) => `${x} m²`), `Area = ${len} × ${wid} = ${len * wid} m².`);
    }
  } else if (num <= 8) {
    for (let i = 1; i <= 30; i++) {
      const x = (i % 14) + 2;
      const a = (i % 5) + 2;
      const b = (i * 3) % 11;
      const c = a * x + b;
      push('Linear Equations', `Solve for x: ${a}x + ${b} = ${c}`, x, numDistractors(x, 1), `${a}x = ${c - b}, so x = ${c - b} ÷ ${a} = ${x}.`);
      const n = i + 2;
      push('Squares & Roots', `What is ${n}² (${n} squared)?`, n * n, numDistractors(n * n, n), `${n} × ${n} = ${n * n}.`);
      push('Squares & Roots', `What is √${n * n}?`, n, numDistractors(n, 1), `Because ${n} × ${n} = ${n * n}, √${n * n} = ${n}.`);
      const p = i * 500;
      const r = (i % 5) + 4;
      const t = 2;
      const si = (p * r * t) / 100;
      push('Simple Interest', `Find Simple Interest on ₹${p} at ${r}% per year for ${t} years.`, `₹${si}`, numDistractors(si, 50).map((v) => `₹${v}`), `SI = (${p} × ${r} × ${t}) / 100 = ₹${si}.`);
    }
  } else if (num <= 10) {
    for (let i = 1; i <= 30; i++) {
      const a = 1;
      const b = (i % 9) + 2;
      const c = (i % 6) + 1;
      const disc = b * b - 4 * a * c;
      push('Quadratic Equations', `Discriminant (b² - 4ac) of x² + ${b}x + ${c} = 0 is:`, disc, numDistractors(disc, 4, true), `D = ${b}² - 4(1)(${c}) = ${b * b} - ${4 * c} = ${disc}.`);
      const first = i + 1;
      const diff = (i % 5) + 2;
      const nth = (i % 6) + 5;
      const term = first + (nth - 1) * diff;
      push('Arithmetic Progression', `Find the ${nth}th term of AP: ${first}, ${first + diff}, ${first + 2 * diff}, ...`, term, numDistractors(term, diff), `aₙ = a + (n-1)d = ${first} + ${nth - 1}×${diff} = ${term}.`);
      const triples = [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15], [7, 24, 25]];
      const [s1, s2, h] = triples[i % triples.length];
      const k = Math.floor(i / triples.length) + 1;
      push('Pythagoras Theorem', `Right triangle has legs ${s1 * k} cm and ${s2 * k} cm. Hypotenuse is:`, `${h * k} cm`, numDistractors(h * k, 2).map((v) => `${v} cm`), `√((${s1 * k})² + (${s2 * k})²) = ${h * k} cm.`);
      const rad = i + 1;
      push('Circles', `Circumference of a circle with radius ${rad} cm (in terms of π) is:`, `${2 * rad}π cm`, numDistractors(2 * rad, 2).map((v) => `${v}π cm`), `C = 2πr = 2π(${rad}) = ${2 * rad}π cm.`);
    }
  } else {
    // Std 11 & 12: Calculus, Matrices, Permutations, Vectors
    for (let i = 1; i <= 30; i++) {
      const k = (i % 9) + 2;
      const p = (i % 5) + 2;
      push('Differentiation', `Find d/dx of ${k}x^${p}:`, `${k * p}x^${p - 1}`, [`${k * p}x^${p}`, `${k}x^${p - 1}`, `${k + p}x^${p - 1}`], `Power rule: d/dx(axⁿ) = a·n·xⁿ⁻¹ → ${k * p}x^${p - 1}.`);
      const a = (i % 7) + 2;
      const b = (i % 5) + 1;
      const c = (i % 4) + 1;
      const d = (i % 6) + 2;
      const det = a * d - b * c;
      push('Matrices & Determinants', `Find determinant of 2×2 matrix [[${a}, ${b}], [${c}, ${d}]]:`, det, numDistractors(det, 2, true), `det = ad - bc = (${a}×${d}) - (${b}×${c}) = ${det}.`);
      const x0 = (i % 5) + 1;
      const val = k * x0 * x0;
      push('Limits & Functions', `If f(x) = ${k}x², what is f(${x0})?`, val, numDistractors(val, k), `f(${x0}) = ${k} × (${x0})² = ${val}.`);
      const lim = (i % 6) + 2;
      const intAns = lim * lim;
      push('Definite Integration', `Evaluate ∫₀^${lim} 2x dx:`, intAns, numDistractors(intAns, 3), `[x²]₀^${lim} = ${lim}² - 0 = ${intAns}.`);
    }
  }

  return out;
}

// ==================== VERIFIED FACT PAIR BANKS ====================
// Each tuple: [chapter, term, factOrDef]
const SCIENCE_FACTS = [
  ['Human Body', 'Heart', 'Organ that pumps blood throughout the body'],
  ['Human Body', 'Lungs', 'Organs responsible for breathing and gas exchange'],
  ['Human Body', 'Brain', 'Control center of the nervous system'],
  ['Human Body', 'Kidney', 'Bean-shaped organ that filters waste from blood'],
  ['Human Body', 'Liver', 'Largest internal gland in the human body'],
  ['Human Body', 'Femur', 'Longest and strongest bone in the human body'],
  ['Human Body', 'Skin', 'Largest external organ protecting the body'],
  ['Human Body', 'Stomach', 'Organ that digests food with acidic juices'],
  ['Cells & Biology', 'Mitochondria', 'Cell organelle known as the powerhouse of the cell'],
  ['Cells & Biology', 'Chlorophyll', 'Green pigment in leaves that traps sunlight'],
  ['Cells & Biology', 'Nucleus', 'Control center containing DNA inside a cell'],
  ['Cells & Biology', 'Photosynthesis', 'Process by which plants make food using sunlight'],
  ['Cells & Biology', 'Xylem', 'Plant tissue that transports water from roots upward'],
  ['Cells & Biology', 'Phloem', 'Plant tissue that transports food across the plant'],
  ['Cells & Biology', 'DNA', 'Molecule that carries hereditary genetic information'],
  ['Cells & Biology', 'RBC', 'Red blood cells that carry oxygen via hemoglobin'],
  ['Physics', 'Newton', 'SI unit of force'],
  ['Physics', 'Joule', 'SI unit of work and energy'],
  ['Physics', 'Watt', 'SI unit of power'],
  ['Physics', 'Pascal', 'SI unit of pressure'],
  ['Physics', 'Ohm', 'SI unit of electrical resistance'],
  ['Physics', 'Volt', 'SI unit of electric potential difference'],
  ['Physics', 'Ampere', 'SI unit of electric current'],
  ['Physics', 'Coulomb', 'SI unit of electric charge'],
  ['Physics', 'Hertz', 'SI unit of frequency'],
  ['Physics', 'Gravity', 'Attractive force pulling objects toward Earth'],
  ['Physics', 'Friction', 'Force that opposes motion between touching surfaces'],
  ['Physics', 'Convex mirror', 'Mirror used as rear-view mirror in vehicles'],
  ['Physics', 'Dispersion', 'Splitting of white light into seven rainbow colors'],
  ['Physics', 'Speed of light', 'Approximately 3 × 10⁸ meters per second in vacuum'],
  ['Chemistry', 'Oxygen', 'Gas essential for respiration and combustion'],
  ['Chemistry', 'Nitrogen', 'Most abundant gas (78%) in Earth’s atmosphere'],
  ['Chemistry', 'Carbon dioxide', 'Gas absorbed by plants during photosynthesis'],
  ['Chemistry', 'Hydrogen', 'Lightest chemical element with atomic number 1'],
  ['Chemistry', 'Gold', 'Precious metal with chemical symbol Au'],
  ['Chemistry', 'Sodium', 'Soft reactive metal with chemical symbol Na'],
  ['Chemistry', 'Iron', 'Metal with chemical symbol Fe used in steel'],
  ['Chemistry', 'Copper', 'Good electrical conductor metal with symbol Cu'],
  ['Chemistry', 'Mercury', 'Only metal that is liquid at room temperature'],
  ['Chemistry', 'Diamond', 'Hardest naturally occurring mineral (carbon form)'],
  ['Chemistry', 'pH 7', 'Neutral pH value of pure distilled water'],
  ['Chemistry', 'Citric acid', 'Natural acid found in lemons and oranges'],
  ['Space', 'Mars', 'Planet famously known as the Red Planet'],
  ['Space', 'Jupiter', 'Largest planet in our Solar System'],
  ['Space', 'Mercury', 'Planet closest to the Sun'],
  ['Space', 'Saturn', 'Planet famous for its bright icy rings'],
  ['Space', 'Venus', 'Hottest planet in our Solar System'],
  ['Space', 'Sun', 'Star at the center of our Solar System'],
  ['Nutrition', 'Vitamin D', 'Vitamin synthesized by skin in sunlight'],
  ['Nutrition', 'Vitamin C', 'Vitamin whose deficiency causes scurvy'],
  ['Nutrition', 'Calcium', 'Mineral vital for strong bones and teeth'],
  ['Nutrition', 'Iron', 'Mineral needed to prevent anemia'],
];

const ENGLISH_FACTS = [
  ['Synonyms', 'Happy', 'Joyful'],
  ['Synonyms', 'Big', 'Enormous'],
  ['Synonyms', 'Fast', 'Swift'],
  ['Synonyms', 'Brave', 'Courageous'],
  ['Synonyms', 'Smart', 'Intelligent'],
  ['Synonyms', 'Kind', 'Benevolent'],
  ['Synonyms', 'Begin', 'Start'],
  ['Synonyms', 'End', 'Finish'],
  ['Synonyms', 'Rich', 'Wealthy'],
  ['Synonyms', 'Calm', 'Peaceful'],
  ['Synonyms', 'Diligent', 'Hardworking'],
  ['Synonyms', 'Silent', 'Quiet'],
  ['Synonyms', 'Huge', 'Gigantic'],
  ['Synonyms', 'Bright', 'Radiant'],
  ['Synonyms', 'Honest', 'Truthful'],
  ['Synonyms', 'Rare', 'Scarce'],
  ['Synonyms', 'Help', 'Assist'],
  ['Synonyms', 'Build', 'Construct'],
  ['Antonyms', 'Ancient', 'Modern'],
  ['Antonyms', 'Hot', 'Cold'],
  ['Antonyms', 'Victory', 'Defeat'],
  ['Antonyms', 'Expand', 'Contract'],
  ['Antonyms', 'Optimistic', 'Pessimistic'],
  ['Antonyms', 'Generous', 'Selfish'],
  ['Antonyms', 'Polite', 'Rude'],
  ['Antonyms', 'Permanent', 'Temporary'],
  ['Antonyms', 'Success', 'Failure'],
  ['Antonyms', 'Courage', 'Cowardice'],
  ['Antonyms', 'Include', 'Exclude'],
  ['Antonyms', 'Accept', 'Reject'],
  ['Antonyms', 'Increase', 'Decrease'],
  ['Antonyms', 'Active', 'Passive'],
  ['Antonyms', 'Light', 'Dark'],
  ['Antonyms', 'Weak', 'Strong'],
  ['Grammar', 'Noun', 'Word naming a person, place, animal, or thing'],
  ['Grammar', 'Verb', 'Word showing an action or state of being'],
  ['Grammar', 'Adjective', 'Word that describes or modifies a noun'],
  ['Grammar', 'Adverb', 'Word that modifies a verb or adjective'],
  ['Grammar', 'Pronoun', 'Word used in place of a noun (he, she, they)'],
  ['Grammar', 'Preposition', 'Word showing position/relation (on, in, under)'],
  ['Grammar', 'Conjunction', 'Word joining clauses or words (and, but, or)'],
  ['Literary Devices', 'Simile', 'Comparison using "like" or "as"'],
  ['Literary Devices', 'Metaphor', 'Direct comparison without "like" or "as"'],
  ['Literary Devices', 'Personification', 'Giving human qualities to non-human things'],
  ['Literary Devices', 'Alliteration', 'Repeating the same beginning consonant sound'],
  ['Literary Devices', 'Hyperbole', 'Intentional extreme exaggeration'],
  ['Idioms', 'Piece of cake', 'Something very easy to accomplish'],
  ['Idioms', 'Once in a blue moon', 'Something that happens very rarely'],
  ['Idioms', 'Break a leg', 'A cheerful way to wish good luck'],
  ['Idioms', 'Hit the books', 'To study very hard'],
  ['Idioms', 'Under the weather', 'Feeling slightly sick or unwell'],
];

const SS_FACTS = [
  ['India Capitals', 'India', 'New Delhi'],
  ['State Capitals', 'Gujarat', 'Gandhinagar'],
  ['State Capitals', 'Maharashtra', 'Mumbai'],
  ['State Capitals', 'Rajasthan', 'Jaipur'],
  ['State Capitals', 'Karnataka', 'Bengaluru'],
  ['State Capitals', 'Tamil Nadu', 'Chennai'],
  ['State Capitals', 'West Bengal', 'Kolkata'],
  ['State Capitals', 'Kerala', 'Thiruvananthapuram'],
  ['State Capitals', 'Punjab', 'Chandigarh'],
  ['State Capitals', 'Uttar Pradesh', 'Lucknow'],
  ['State Capitals', 'Bihar', 'Patna'],
  ['State Capitals', 'Madhya Pradesh', 'Bhopal'],
  ['State Capitals', 'Assam', 'Dispur'],
  ['State Capitals', 'Odisha', 'Bhubaneswar'],
  ['State Capitals', 'Telangana', 'Hyderabad'],
  ['Geography', 'Pacific Ocean', 'Largest and deepest ocean on Earth'],
  ['Geography', 'Asia', 'Largest continent by area and population'],
  ['Geography', 'Mount Everest', 'Highest mountain peak in the world'],
  ['Geography', 'Nile', 'Longest river in Africa'],
  ['Geography', 'Ganga', 'National river of India'],
  ['Geography', 'Equator', 'Imaginary 0° latitude line splitting North & South'],
  ['Geography', 'Tropic of Cancer', '23.5°N latitude passing across middle India'],
  ['Geography', 'Himalayas', 'Young fold mountain range in northern India'],
  ['Geography', 'Black Soil', 'Regur soil ideal for growing cotton'],
  ['Geography', 'Stratosphere', 'Atmospheric layer housing the ozone layer'],
  ['Geography', 'Gir National Park', 'Home of Asiatic lions in Gujarat'],
  ['Geography', 'Sahara', 'Largest hot desert in the world'],
  ['Geography', 'Australia', 'Smallest continent in the world'],
  ['History', '1857', 'Year of the First War of Indian Independence'],
  ['History', '1930', 'Year of Mahatma Gandhi’s Dandi March'],
  ['History', '1942', 'Year the Quit India Movement began'],
  ['History', '1947', 'Year India gained independence'],
  ['History', '1950', 'Year India’s Constitution came into effect'],
  ['History', '1789', 'Year the French Revolution started'],
  ['History', 'Shah Jahan', 'Mughal emperor who built the Taj Mahal'],
  ['History', 'Babur', 'Founder of the Mughal Empire in India (1526)'],
  ['History', 'Ashoka', 'Mauryan emperor who spread Buddhism after Kalinga'],
  ['History', 'Chanakya', 'Author of ancient treatise Arthashastra'],
  ['History', 'Dr. B. R. Ambedkar', 'Chairman of India’s Constitution Drafting Committee'],
  ['History', 'Sardar Patel', 'Iron Man of India who united princely states'],
  ['Civics', 'Democracy', 'Government of, by, and for the people'],
  ['Civics', 'Parliament', 'National law-making body of India'],
  ['Civics', 'President', 'Constitutional head of India'],
  ['Civics', 'Supreme Court', 'Highest judicial court in India'],
  ['Civics', 'Article 17', 'Constitutional article abolishing untouchability'],
  ['Economics', 'GDP', 'Total value of goods & services produced domestically'],
  ['Economics', 'RBI', 'India’s central bank controlling monetary policy'],
  ['Economics', '1991', 'Year of India’s LPG economic liberalization reforms'],
  ['Economics', 'CPI', 'Index tracking retail price inflation'],
  ['Economics', 'Law of Demand', 'Higher price generally leads to lower demand'],
];

const GUJARATI_FACTS = [
  ['સમાનાર્થી', 'સૂર્ય', 'રવિ / ભાનુ / દિવાકર'],
  ['સમાનાર્થી', 'પાણી', 'જળ / નીર / વારિ'],
  ['સમાનાર્થી', 'મિત્ર', 'દોસ્ત / સખા / ભાઈબંધ'],
  ['સમાનાર્થી', 'ચંદ્ર', 'શશી / સોમ / મયંક'],
  ['સમાનાર્થી', 'પવન', 'વાયુ / સમીર / અનિલ'],
  ['સમાનાર્થી', 'પૃથ્વી', 'ધરતી / વસુંધરા / ભૂમિ'],
  ['સમાનાર્થી', 'આકાશ', 'ગગન / નભ / અંબર'],
  ['સમાનાર્થી', 'ફૂલ', 'પુષ્પ / સુમન / કુસુમ'],
  ['સમાનાર્થી', 'ઘર', 'ગૃહ / મકાન / નિવાસ'],
  ['સમાનાર્થી', 'પર્વત', 'ગિરિ / ડુંગર / પહાડ'],
  ['સમાનાર્થી', 'આંખ', 'નયન / નેત્ર / ચક્ષુ'],
  ['સમાનાર્થી', 'હાથ', 'કર / હસ્ત / પાણિ'],
  ['સમાનાર્થી', 'રાજા', 'નૃપ / ભૂપ / સમ્રાટ'],
  ['સમાનાર્થી', 'અગ્નિ', 'આગ / અનલ / પાવક'],
  ['સમાનાર્થી', 'સમુદ્ર', 'સાગર / દરિયો / ઉદધિ'],
  ['વિરુદ્ધાર્થી', 'દિવસ', 'રાત'],
  ['વિરુદ્ધાર્થી', 'સત્ય', 'અસત્ય'],
  ['વિરુદ્ધાર્થી', 'નાનું', 'મોટું'],
  ['વિરુદ્ધાર્થી', 'ગરમ', 'ઠંડું'],
  ['વિરુદ્ધાર્થી', 'જય', 'પરાજય'],
  ['વિરુદ્ધાર્થી', 'આવક', 'જાવક'],
  ['વિરુદ્ધાર્થી', 'આદર', 'અનાદર'],
  ['વિરુદ્ધાર્થી', 'ઉત્થાન', 'પતન'],
  ['વિરુદ્ધાર્થી', 'અમૃત', 'વિષ'],
  ['વિરુદ્ધાર્થી', 'સજીવ', 'નિર્જીવ'],
  ['વિરુદ્ધાર્થી', 'જ્ઞાન', 'અજ્ઞાન'],
  ['વિરુદ્ધાર્થી', 'આશા', 'નિરાશા'],
  ['વિરુદ્ધાર્થી', 'સુખ', 'દુઃખ'],
  ['વિરુદ્ધાર્થી', 'પ્રેમ', 'ધિક્કાર'],
  ['વિરુદ્ધાર્થી', 'આકાશ (વિરોધી)', 'પાતાળ'],
  ['સાહિત્ય', 'નરસિંહ મહેતા', 'ગુજરાતી ભાષાના આદિકવિ'],
  ['સાહિત્ય', 'ઝવેરચંદ મેઘાણી', 'રાષ્ટ્રીય શાયર'],
  ['સાહિત્ય', 'ગોવર્ધનરામ ત્રિપાઠી', 'સરસ્વતીચંદ્રના લેખક'],
  ['સાહિત્ય', 'પન્નાલાલ પટેલ', 'માનવીની ભવાઈના લેખક'],
  ['સાહિત્ય', 'ઉમાશંકર જોશી', 'પ્રથમ ગુજરાતી જ્ઞાનપીઠ વિજેતા'],
  ['સાહિત્ય', 'મહાત્મા ગાંધી', 'સત્યના પ્રયોગો આત્મકથાના લેખક'],
  ['સાહિત્ય', 'કનૈયાલાલ મુનશી', 'પાટણની પ્રભુતાના લેખક'],
  ['સાહિત્ય', 'પ્રેમાનંદ', 'ગુજરાતી આખ્યાનના પિતા'],
  ['સાહિત્ય', 'વીર નર્મદ', 'જય જય ગરવી ગુજરાતના કવિ'],
  ['સાહિત્ય', 'કલાપી', 'સુરતાની વાડીનો મીઠો મોરલો'],
  ['રૂઢિપ્રયોગ', 'આભ આંબવું', 'ખૂબ ઊંચી સફળતા મેળવવી'],
  ['રૂઢિપ્રયોગ', 'કાન ભંભેરવા', 'ચુગલી કરવી / ભડકાવવું'],
  ['રૂઢિપ્રયોગ', 'લાલપીળા થવું', 'ખૂબ ગુસ્સે થવું'],
  ['રૂઢિપ્રયોગ', 'મન મોહી લેવું', 'ખૂબ ગમી જવું / આકર્ષવું'],
  ['ગુજરાત પરિચય', 'ગાંધીનગર', 'ગુજરાત રાજ્યનું પાટનગર'],
  ['ગુજરાત પરિચય', 'સુરત', 'ડાયમંડ સિટી તરીકે જાણીતું શહેર'],
  ['ગુજરાત પરિચય', 'અમદાવાદ', 'ભારતનું પ્રથમ વર્લ્ડ હેરિટેજ સિટી'],
  ['ગુજરાત પરિચય', 'ગિરનાર', 'ગુજરાતનો સૌથી ઊંચો પર્વત'],
  ['ગુજરાત પરિચય', 'નર્મદા', 'ગુજરાતની જીવાદોરી નદી'],
  ['ગુજરાત પરિચય', 'સોમનાથ', 'બાર જ્યોતિર્લિંગમાંનું પ્રથમ'],
];

const HINDI_FACTS = [
  ['पर्यायवाची', 'सूरज', 'रवि / दिनकर / भास्कर'],
  ['पर्यायवाची', 'पानी', 'जल / नीर / वारि'],
  ['पर्यायवाची', 'आकाश', 'गगन / नभ / अंबर'],
  ['पर्यायवाची', 'कमल', 'पंकज / नीरज / सरोज'],
  ['पर्यायवाची', 'हवा', 'वायु / पवन / समीर'],
  ['पर्यायवाची', 'पृथ्वी', 'धरती / वसुधा / भूमि'],
  ['पर्यायवाची', 'चाँद', 'चंद्र / शशि / राकेश'],
  ['पर्यायवाची', 'फूल', 'पुष्प / सुमन / कुसुम'],
  ['पर्यायवाची', 'पर्वत', 'गिरि / पहाड़ / नग'],
  ['पर्यायवाची', 'आग', 'अग्नि / अनल / पावक'],
  ['पर्यायवाची', 'घर', 'गृह / आवास / सदन'],
  ['पर्यायवाची', 'आँख', 'नेत्र / नयन / लोचन'],
  ['पर्यायवाची', 'मित्र', 'दोस्त / सखा / सहचर'],
  ['पर्यायवाची', 'नदी', 'सरिता / तटिनी / वाहिनी'],
  ['पर्यायवाची', 'राजा', 'नृप / भूप / सम्राट'],
  ['विलोम शब्द', 'दिन', 'रात'],
  ['विलोम शब्द', 'छोटा', 'बड़ा'],
  ['विलोम शब्द', 'सुख', 'दुख'],
  ['विलोम शब्द', 'सत्य', 'असत्य'],
  ['विलोम शब्द', 'अमृत', 'विष'],
  ['विलोम शब्द', 'आदर', 'अनादर'],
  ['विलोम शब्द', 'ज्ञान', 'अज्ञान'],
  ['विलोम शब्द', 'आशा', 'निराशा'],
  ['विलोम शब्द', 'विजय', 'पराजय'],
  ['विलोम शब्द', 'सापेक्ष', 'निरपेक्ष'],
  ['विलोम शब्द', 'आदान', 'प्रदान'],
  ['विलोम शब्द', 'उदय', 'अस्त'],
  ['विलोम शब्द', 'नवीन', 'प्राचीन'],
  ['विलोम शब्द', 'स्वतंत्र', 'परतंत्र'],
  ['विलोम शब्द', 'लाभ', 'हानि'],
  ['मुहावरे', 'नौ दो ग्यारह होना', 'तुरंत भाग जाना'],
  ['मुहावरे', 'आँखों का तारा', 'अत्यंत प्रिय होना'],
  ['मुहावरे', 'ईद का चाँद होना', 'बहुत दिनों बाद दिखाई देना'],
  ['मुहावरे', 'लोहा लेना', 'बहादुरी से मुकाबला करना'],
  ['मुहावरे', 'दाँत खट्टे करना', 'बुरी तरह हरा देना'],
  ['मुहावरे', 'अक्ल का दुश्मन', 'बहुत मूर्ख व्यक्ति'],
  ['साहित्य', 'तुलसीदास', 'रामचरितमानस के रचयिता'],
  ['साहित्य', 'मुंशी प्रेमचंद', 'ईदगाह और गोदान के लेखक'],
  ['साहित्य', 'जयशंकर प्रसाद', 'कामायनी महाकाव्य के कवि'],
  ['साहित्य', 'महादेवी वर्मा', 'अतीत के चलचित्र की लेखिका'],
  ['साहित्य', 'मैथिलीशरण गुप्त', 'हिंदी के प्रसिद्ध राष्ट्रकवि'],
  ['साहित्य', 'कबीरदास', 'बीजक और दोहों के महान संत कवि'],
  ['साहित्य', 'सूरदास', 'श्रीकृष्ण भक्ति के प्रसिद्ध कवि'],
  ['साहित्य', 'सूर्यकांत त्रिपाठी निराला', 'छायावाद के प्रमुख स्तंभ कवि'],
  ['व्याकरण', 'संज्ञा', 'किसी व्यक्ति, वस्तु या स्थान का नाम'],
  ['व्याकरण', 'सर्वनाम', 'संज्ञा के स्थान पर प्रयुक्त होने वाला शब्द'],
  ['व्याकरण', 'विशेषण', 'संज्ञा या सर्वनाम की विशेषता बताने वाला शब्द'],
  ['व्याकरण', 'क्रिया', 'किसी कार्य के करने या होने का बोध कराने वाला शब्द'],
  ['व्याकरण', 'सर्वज्ञ', 'जो सब कुछ जानता हो'],
  ['व्याकरण', 'सूर्योदय', 'सूर्य + उदय का सही संधि रूप'],
];

const CS_FACTS = [
  ['Hardware', 'CPU', 'Central Processing Unit — the brain of a computer'],
  ['Hardware', 'RAM', 'Volatile memory storing active running programs'],
  ['Hardware', 'SSD', 'Fast solid-state permanent storage drive'],
  ['Hardware', 'Monitor', 'Output screen displaying text, images, and video'],
  ['Hardware', 'Keyboard', 'Primary input device for typing text'],
  ['Hardware', 'Mouse', 'Pointing device used to click and drag'],
  ['Hardware', 'Printer', 'Output device creating physical paper copies'],
  ['Hardware', 'Scanner', 'Input device digitizing paper documents'],
  ['Hardware', 'GPU', 'Processor specialized for graphics and AI training'],
  ['Hardware', 'Motherboard', 'Main circuit board connecting all components'],
  ['Software', 'Operating System', 'Core software managing hardware (Windows, Linux, macOS)'],
  ['Software', 'Compiler', 'Translates entire source code into machine code'],
  ['Software', 'Interpreter', 'Executes code line by line'],
  ['Software', 'Browser', 'App used to open websites (Chrome, Firefox, Safari)'],
  ['Software', 'Git', 'Version control system tracking code history'],
  ['Web Tech', 'HTML', 'Markup language defining webpage structure'],
  ['Web Tech', 'CSS', 'Stylesheet language controlling webpage design & layout'],
  ['Web Tech', 'JavaScript', 'Programming language bringing interactivity to web pages'],
  ['Web Tech', 'React', 'Popular open-source UI library built by Meta'],
  ['Web Tech', 'Node.js', 'Runtime letting JavaScript run on backend servers'],
  ['Web Tech', 'API', 'Interface allowing two software systems to communicate'],
  ['Web Tech', 'JSON', 'Lightweight text format for exchanging structured data'],
  ['Web Tech', 'HTTP', 'Protocol used to transfer web pages on the internet'],
  ['Web Tech', 'URL', 'Uniform Resource Locator — a webpage’s address'],
  ['Web Tech', 'DNS', 'Translates domain names into IP addresses'],
  ['Databases', 'SQL', 'Language used to query relational databases'],
  ['Databases', 'SQLite', 'Lightweight serverless file-based SQL database'],
  ['Databases', 'SELECT', 'SQL command to fetch rows from a table'],
  ['Databases', 'Primary Key', 'Unique identifier for each row in a table'],
  ['Databases', 'Index', 'Data structure that speeds up database searches'],
  ['AI & ML', 'AI', 'Artificial Intelligence — machines performing smart tasks'],
  ['AI & ML', 'Machine Learning', 'Systems that learn patterns directly from data'],
  ['AI & ML', 'LLM', 'Large Language Model trained on vast text'],
  ['AI & ML', 'RAG', 'Retrieval-Augmented Generation grounding AI in documents'],
  ['AI & ML', 'Transformer', 'Neural architecture powered by self-attention'],
  ['AI & ML', 'Self-Attention', 'Mechanism letting words weigh context from all other words'],
  ['AI & ML', 'Overfitting', 'Model memorizing training data instead of generalizing'],
  ['AI & ML', 'Token', 'Word or sub-word chunk processed by an LLM'],
  ['AI & ML', 'Embedding', 'Numeric vector representing semantic meaning'],
  ['AI & ML', 'Supervised Learning', 'Training models with labeled input-output pairs'],
  ['Cyber Safety', 'Phishing', 'Fake emails/links attempting to steal passwords'],
  ['Cyber Safety', 'Encryption', 'Scrambling data so only authorized keys can read it'],
  ['Cyber Safety', 'Firewall', 'Security barrier monitoring network traffic'],
  ['Cyber Safety', '2FA', 'Two-Factor Authentication adding an extra login check'],
  ['Cyber Safety', 'Malware', 'Harmful software designed to damage or spy on devices'],
  ['Algorithms', 'Binary', 'Number system using only 0s and 1s'],
  ['Algorithms', 'Algorithm', 'Ordered step-by-step procedure solving a problem'],
  ['Algorithms', 'Stack', 'LIFO (Last-In, First-Out) data structure'],
  ['Algorithms', 'Queue', 'FIFO (First-In, First-Out) data structure'],
  ['Algorithms', 'Binary Search', 'Fast O(log n) search dividing sorted data in half'],
];

function generateFromFactBank(std, subject, factBank, needed, mode = 'standard') {
  const out = [];
  const stdIdx = STANDARDS.indexOf(std);
  const terms = factBank.map((f) => f[1]);
  const defs = factBank.map((f) => f[2]);

  for (let i = 0; i < factBank.length && out.length < needed; i++) {
    const idx = (i + stdIdx * 5) % factBank.length;
    const [chapter, term, def] = factBank[idx];

    const sameChapter = factBank.filter((f) => f[0] === chapter);
    const termPool = sameChapter.length >= 4 ? sameChapter.map((f) => f[1]) : terms;
    const defPool = sameChapter.length >= 4 ? sameChapter.map((f) => f[2]) : defs;

    const pickDistractors = (pool, correctVal) => {
      const ds = [];
      for (let step = 1; step < pool.length && ds.length < 3; step++) {
        const cand = pool[(idx + step * 3 + stdIdx) % pool.length];
        if (cand !== correctVal && !ds.includes(cand)) ds.push(cand);
      }
      return ds;
    };

    const askReverse = (i + stdIdx) % 2 === 1;
    let prompt = '';
    let correct = '';
    let distractors = [];
    let explanation = '';

    if (subject === 'English') {
      if (chapter === 'Synonyms') {
        prompt = askReverse ? `Which word has a similar meaning to "${def}"?` : `Choose the synonym of "${term}":`;
        correct = askReverse ? term : def;
        distractors = pickDistractors(askReverse ? termPool : defPool, correct);
        explanation = `"${term}" and "${def}" are synonyms.`;
      } else if (chapter === 'Antonyms') {
        prompt = askReverse ? `What is the opposite (antonym) of "${def}"?` : `Choose the antonym (opposite) of "${term}":`;
        correct = askReverse ? term : def;
        distractors = pickDistractors(askReverse ? termPool : defPool, correct);
        explanation = `"${term}" and "${def}" are opposite in meaning.`;
      } else {
        prompt = askReverse ? `Which term matches this description: "${def}"?` : `In English, what does "${term}" mean?`;
        correct = askReverse ? term : def;
        distractors = pickDistractors(askReverse ? termPool : defPool, correct);
        explanation = `${term}: ${def}.`;
      }
    } else if (subject === 'Gujarati') {
      if (chapter === 'સમાનાર્થી') {
        prompt = `[${std}] "${term}" નો સમાનાર્થી શબ્દ કયો છે?`;
        correct = def;
        distractors = pickDistractors(defPool, correct);
        explanation = `"${term}" નો સમાનાર્થી: ${def}.`;
      } else if (chapter === 'વિરુદ્ધાર્થી') {
        prompt = `[${std}] "${term}" નો વિરુદ્ધાર્થી શબ્દ કયો છે?`;
        correct = def;
        distractors = pickDistractors(defPool, correct);
        explanation = `"${term}" નો વિરુદ્ધાર્થી "${def}" થાય છે.`;
      } else {
        prompt = askReverse ? `[${std}] "${def}" — આ કોની સાથે જોડાયેલું છે?` : `[${std}] "${term}" વિષે સાચો વિકલ્પ પસંદ કરો:`;
        correct = askReverse ? term : def;
        distractors = pickDistractors(askReverse ? termPool : defPool, correct);
        explanation = `${term} → ${def}.`;
      }
    } else if (subject === 'Hindi') {
      if (chapter === 'पर्यायवाची') {
        prompt = `[${std}] "${term}" का पर्यायवाची शब्द कौन-सा है?`;
        correct = def;
        distractors = pickDistractors(defPool, correct);
        explanation = `"${term}" के पर्यायवाची: ${def}।`;
      } else if (chapter === 'विलोम शब्द') {
        prompt = `[${std}] "${term}" का विलोम शब्द क्या है?`;
        correct = def;
        distractors = pickDistractors(defPool, correct);
        explanation = `"${term}" का विलोम "${def}" होता है।`;
      } else {
        prompt = askReverse ? `[${std}] "${def}" — इसके लिए सही उत्तर क्या है?` : `[${std}] "${term}" का सही अर्थ/संबंध चुनें:`;
        correct = askReverse ? term : def;
        distractors = pickDistractors(askReverse ? termPool : defPool, correct);
        explanation = `${term} → ${def}।`;
      }
    } else if (subject === 'Social Studies' && chapter.includes('Capitals')) {
      prompt = askReverse ? `Which place has "${def}" as its capital?` : `What is the capital of ${term}?`;
      correct = askReverse ? term : def;
      distractors = pickDistractors(askReverse ? termPool : defPool, correct);
      explanation = `The capital of ${term} is ${def}.`;
    } else {
      prompt = askReverse
        ? `[${chapter}] Which term matches: "${def}"?`
        : `[${chapter}] What best describes "${term}"?`;
      correct = askReverse ? term : def;
      distractors = pickDistractors(askReverse ? termPool : defPool, correct);
      explanation = `${term}: ${def}.`;
    }

    if (mode === 'extra' && out.length >= needed) break;
    const o = makeOptions(correct, distractors);
    out.push([std, subject, chapter, prompt, o.option_a, o.option_b, o.option_c, o.option_d, o.correct_option, explanation]);
  }
  return out;
}

export function buildMissingMassQuestions(getExistingCount, minPerPair = 50) {
  const rows = [];
  const subjectConfigs = [
    ['Maths', null],
    ['Science', SCIENCE_FACTS],
    ['English', ENGLISH_FACTS],
    ['Social Studies', SS_FACTS],
    ['Gujarati', GUJARATI_FACTS],
    ['Hindi', HINDI_FACTS],
    ['Computer & AI', CS_FACTS],
  ];

  for (const std of STANDARDS) {
    for (const [subject, bank] of subjectConfigs) {
      const existing = getExistingCount(std, subject);
      const needed = minPerPair - existing;
      if (needed <= 0) continue;

      if (subject === 'Maths') {
        rows.push(...generateMathsForStd(std, needed));
      } else {
        rows.push(...generateFromFactBank(std, subject, bank, needed));
      }
    }
  }
  return rows;
}
