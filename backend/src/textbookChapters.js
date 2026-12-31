// Real Numbered Textbook Chapter Catalog (NCERT / GSEB / ICSE aligned) for Std 1–12
// Each entry: [chapterLabel, regexKeywordsForMatching]
// Every question in SQLite gets mapped into its best matching numbered textbook chapter!

export const CHAPTER_CATALOG = {
  Maths: {
    'Std 1': [
      ['Ch 1: Shapes and Space', /shape|round|circle|square|triangle|corner|space/i],
      ['Ch 2: Numbers from 1 to 20', /after|before|count|smallest|biggest|number|pattern/i],
      ['Ch 3: Addition', /\+|plus|sum|add|total/i],
      ['Ch 4: Subtraction', /-|minus|left|subtract|difference/i],
    ],
    'Std 2': [
      ['Ch 1: Counting in Groups & Patterns', /count|group|pattern|skip|tens|even|odd|after/i],
      ['Ch 2: Addition & Subtraction', /\+|-|plus|minus|add|subtract/i],
      ['Ch 3: Shapes & Lines', /triangle|square|circle|side|corner|shape/i],
      ['Ch 4: Time & Calendar', /month|year|week|day|hour|minute|clock/i],
    ],
    'Std 3': [
      ['Ch 1: Numbers & Place Value', /place value|number|digit|count|after|round/i],
      ['Ch 2: Multiplication Tables', /×|multiply|times|table/i],
      ['Ch 3: Division Basics', /÷|divide|share|equal/i],
      ['Ch 4: Measurement, Time & Money', /cm|meter|minute|hour|rupee|paise|perimeter|kg|gram/i],
    ],
    'Std 4': [
      ['Ch 1: Place Value & Large Numbers', /place value|digit|thousand|hundred/i],
      ['Ch 2: Multiplication & Division', /×|÷|multiply|divide/i],
      ['Ch 3: Fractions (Halves & Quarters)', /fraction|\/|half|quarter|bigger/i],
      ['Ch 4: Perimeter, Time & Units', /perimeter|cm|meter|gram|kilogram|hour|minute|square/i],
    ],
    'Std 5': [
      ['Ch 1: Multiples & Factors (HCF/LCM)', /hcf|lcm|factor|multiple|prime/i],
      ['Ch 2: Fractions & Decimals', /fraction|decimal|0\.|\/|equivalent/i],
      ['Ch 3: Percentages', /%|percent/i],
      ['Ch 4: Area, Perimeter & Angles', /area|perimeter|angle|90°|square|rectangle|m²|cm/i],
    ],
    'Std 6': [
      ['Ch 1: Knowing Our Numbers & Integers', /whole number|integer|\(-|negative|smallest/i],
      ['Ch 2: Playing with Numbers (HCF & LCM)', /hcf|lcm|factor|multiple/i],
      ['Ch 3: Ratio, Proportion & Percentage', /ratio|:|%|percent/i],
      ['Ch 4: Basic Geometry & Mensuration', /triangle|angle|180°|area|perimeter|rectangle|m²/i],
    ],
    'Std 7': [
      ['Ch 1: Integers & Fractions', /integer|\(-|negative|×|÷/i],
      ['Ch 2: Simple Linear Equations', /solve for x|equation|=|2x|x \+/i],
      ['Ch 3: Comparing Quantities (SI & %)', /simple interest|si|%|percent|₹/i],
      ['Ch 4: Squares, Area & Perimeter', /squared|²|√|area|rectangle|m²/i],
    ],
    'Std 8': [
      ['Ch 1: Linear Equations in One Variable', /solve for x|equation|=|\dx/i],
      ['Ch 2: Squares, Square Roots & Cubes', /squared|²|√|cube|root/i],
      ['Ch 3: Algebraic Expressions & Identities', /simplify|expand|\(a|a³|a²|identity/i],
      ['Ch 4: Quadrilaterals, Polygons & Interest', /polygon|pentagon|angle|360°|540°|interest|₹|si/i],
    ],
    'Std 9': [
      ['Ch 1: Number Systems', /irrational|rational|√2|number/i],
      ['Ch 2: Polynomials', /polynomial|degree|x³|x²/i],
      ['Ch 3: Lines, Angles & Triangles', /triangle|hypotenuse|pythagoras|supplementary|angle|scalene|60°/i],
      ['Ch 4: Circles, AP & Quadratic Practice', /circle|circumference|π|ap|discriminant|b²|probability|coin/i],
    ],
    'Std 10': [
      ['Ch 1: Polynomials & Quadratic Equations', /polynomial|zeroes|discriminant|b²|quadratic|α \+ β/i],
      ['Ch 2: Arithmetic Progressions (AP)', /ap:|ap |term of ap|arithmetic progression/i],
      ['Ch 3: Triangles & Coordinate Geometry', /triangle|hypotenuse|pythagoras|distance between|\(0,0\)/i],
      ['Ch 4: Trigonometry, Circles & GST', /sin|cos|tan|circle|circumference|πr²|gst|cgst/i],
    ],
    'Std 11': [
      ['Ch 1: Sets, Relations & Functions', /set|subset|power set|p\(a\)|f\(x\)|f\(/i],
      ['Ch 2: Trigonometry & Permutations', /radian|180°|!|factorial|permutation/i],
      ['Ch 3: Limits & Derivatives', /d\/dx|derivative|sin\(x\)|differenti/i],
      ['Ch 4: Matrices & Integration', /matrix|determinant|det|∫|integrat/i],
    ],
    'Std 12': [
      ['Ch 1: Relations, Functions & Matrices', /relation|equivalence|matrix|determinant|det/i],
      ['Ch 2: Differentiation (Calculus)', /d\/dx|derivative|ln\(x\)|eˣ|differenti/i],
      ['Ch 3: Integration (Definite & Indefinite)', /∫|integrat/i],
      ['Ch 4: Probability & Functions', /probability|p\(a|exclusive|f\(/i],
    ],
  },

  Science: {
    'Std 1': [
      ['Ch 1: My Body & Good Habits', /eye|ear|nose|teeth|brush|body|hand|see|smell/i],
      ['Ch 2: Living & Non-Living Things', /living|dog|cat|animal|plant|meow/i],
      ['Ch 3: Our Food & Water', /milk|food|water|cow|buffalo|eat/i],
      ['Ch 4: Earth, Sun & Space', /sun|moon|earth|planet|mars|jupiter|star|light/i],
    ],
    'Std 2': [
      ['Ch 1: Animals & Their Uses', /animal|wool|sheep|lion|herbivore|milk|egg/i],
      ['Ch 2: Plants & Nature', /plant|leaf|root|photosynthesis|chlorophyll|sunlight/i],
      ['Ch 3: Clean Water & Health', /water|boil|germ|vitamin|calcium|iron|nutrition/i],
      ['Ch 4: Matter, Force & Space', /solid|liquid|gas|force|planet|sun|moon/i],
    ],
    'Std 3': [
      ['Ch 1: Parts of a Plant', /plant|root|leaf|flower|seed|chlorophyll|photosynthesis|xylem|phloem/i],
      ['Ch 2: States of Matter & Air', /solid|liquid|gas|ice|melt|water|oxygen|nitrogen|carbon/i],
      ['Ch 3: Human Body & Sense Organs', /sense|nose|heart|brain|lung|kidney|liver|bone|skin/i],
      ['Ch 4: Living World & Space', /frog|amphibian|planet|mars|jupiter|sun|saturn|mercury/i],
    ],
    'Std 4': [
      ['Ch 1: Food, Teeth & Digestion', /teeth|canine|digest|stomach|vitamin|calcium|iron|nutrition/i],
      ['Ch 2: Earth, Desert & Environment', /desert|salt|મીઠું|કચ્છ|animal|egg|hen|plant/i],
      ['Ch 3: Human Organ Systems', /heart|blood|lung|brain|kidney|liver|femur|skin|rbc/i],
      ['Ch 4: Solar System & Forces', /planet|jupiter|mars|venus|saturn|mercury|sun|gravity|friction|light/i],
    ],
    'Std 5': [
      ['Ch 1: Super Senses & Animals', /sloth|animal|sense|sleep|oxygen|lung/i],
      ['Ch 2: Seeds, Plants & Photosynthesis', /seed|embryo|plant|photosynthesis|chlorophyll|xylem|phloem|carbon dioxide/i],
      ['Ch 3: Food, Nutrition & Diseases', /vitamin|scurvy|calcium|iron|stomach|liver|kidney|heart/i],
      ['Ch 4: Force, Matter & Space', /newton|joule|watt|gravity|friction|planet|mars|jupiter|sun|mercury/i],
    ],
    'Std 6': [
      ['Ch 1: Components of Food & Nutrition', /starch|iodine|vitamin|scurvy|calcium|iron|nutrition/i],
      ['Ch 2: Light, Shadows & Mirrors', /light|shadow|opaque|mirror|dispersion|rainbow|3 × 10/i],
      ['Ch 3: Electricity, Pressure & Magnets', /conductor|copper|magnet|repel|pole|barometer|pressure|ohm|volt|ampere|watt/i],
      ['Ch 4: Body, Cells & Chemistry', /heart|lung|brain|mitochondria|nucleus|dna|oxygen|nitrogen|gold|sodium|iron/i],
    ],
    'Std 7': [
      ['Ch 1: Heat & Respiration', /heat|conduction|temperature|37°|fish|gill|oxygen|lung/i],
      ['Ch 2: Acids, Bases & Salts', /acid|citric|lemon|nacl|salt|ph 7|water|chemistry|chemical/i],
      ['Ch 3: Light, Motion & Electricity', /mirror|convex|light|friction|gravity|newton|joule|watt|ohm|volt|ampere/i],
      ['Ch 4: Cell Biology & Space', /cell|mitochondria|nucleus|dna|xylem|phloem|chlorophyll|planet|mars|jupiter/i],
    ],
    'Std 8': [
      ['Ch 1: Crop Production & Cells', /kharif|rabi|crop|cell|mitochondria|nucleus|dna|rbc|photosynthesis/i],
      ['Ch 2: Force, Pressure & Friction', /force|newton|pressure|pascal|friction|gravity|joule|watt/i],
      ['Ch 3: Light & Sound', /refraction|mirror|convex|light|dispersion|hertz|frequency/i],
      ['Ch 4: Metals, Air & Space', /nitrogen|oxygen|carbon|hydrogen|gold|sodium|iron|copper|mercury|diamond|planet|શુક્ર/i],
    ],
    'Std 9': [
      ['Ch 1: Matter, Atoms & Molecules', /atom|electron|proton|bohr|sodium|na|gold|au|iron|fe|copper|hydrogen|diamond|mercury/i],
      ['Ch 2: Motion, Force & Newton’s Laws', /velocity|acceleration|slope|newton|law|friction|gravity|force/i],
      ['Ch 3: Work, Energy & Sound', /work|energy|joule|watt|power|pascal|pressure|hertz/i],
      ['Ch 4: Fundamental Unit of Life (Cell)', /cell|mitochondria|nucleus|dna|xylem|phloem|chlorophyll|rbc|heart|kidney/i],
    ],
    'Std 10': [
      ['Ch 1: Chemical Reactions & Acids/Bases', /rust|corrosion|oxidation|acid|citric|ph|glucose|c₆h₁₂o₆|periodic|સમૂહો/i],
      ['Ch 2: Life Processes & Human Body', /heart|lung|kidney|liver|stomach|rbc|dna|xylem|phloem|photosynthesis|nutrition|vitamin/i],
      ['Ch 3: Light — Reflection & Refraction', /mirror|focal|convex|light|dispersion|rainbow|3 × 10/i],
      ['Ch 4: Electricity & Magnetic Effects', /ohm|resistance|voltage|volt|ampere|current|coulomb|charge|watt|joule|newton|torque/i],
    ],
    'Std 11': [
      ['Ch 1: Units, Dimensions & Motion', /dimension|\[m|velocity|gravity|9\.8|isro|sac|newton|joule|watt|pascal/i],
      ['Ch 2: Chemical Bonding & Mole Concept', /avogadro|6\.022|covalent|bond|atom|hydrogen|sodium|gold|iron|ph|acid/i],
      ['Ch 3: Cell Biology & Plant Physiology', /cell|mitochondria|nucleus|dna|xylem|phloem|chlorophyll|photosynthesis|rbc/i],
      ['Ch 4: Physics & Space Foundations', /light|convex|dispersion|ohm|volt|ampere|coulomb|planet|mars|jupiter|sun/i],
    ],
    'Std 12': [
      ['Ch 1: Electrostatics & Current Electricity', /flux|coulomb|charge|ohm|volt|ampere|resistance|electric|watt|joule/i],
      ['Ch 2: Solutions, Electrochem & pH', /ph|hcl|acid|citric|bond|hydrogen|gold|sodium|iron|mercury|diamond|copper/i],
      ['Ch 3: Optics (Ray & Wave)', /rainbow|dispersion|light|mirror|convex|3 × 10|hertz/i],
      ['Ch 4: Genetics & Human Biology', /dna|genetic|mendel|cell|mitochondria|nucleus|rbc|heart|kidney|liver|femur|vitamin/i],
    ],
  },

  English: {
    __default__: [
      ['Ch 1: Vocabulary — Synonyms', /synonym|similar meaning/i],
      ['Ch 2: Vocabulary — Antonyms', /antonym|opposite/i],
      ['Ch 3: Grammar & Parts of Speech', /noun|verb|adjective|adverb|pronoun|preposition|conjunction|article|plural|tense|passive|active|indirect|modal|determiner|tag|conditional|clause|no sooner|spelling|vowel|alphabet|punctuation/i],
      ['Ch 4: Literary Devices & Idioms', /simile|metaphor|personification|alliteration|hyperbole|idiom|piece of cake|blue moon|break a leg|hit the books|weather|shakespeare|lencho|caesar|child|rhyme/i],
    ],
  },

  'Social Studies': {
    __default__: [
      ['Ch 1: India & State Capitals', /capital|new delhi|gandhinagar|mumbai|jaipur|bengaluru|chennai|kolkata|lucknow|patna|bhopal|dispur|hyderabad/i],
      ['Ch 2: Geography & Environment', /ocean|continent|everest|river|ganga|nile|equator|tropic|himalaya|soil|stratosphere|gir|sahara|australia|monsoon|map|season|direction|compass|દરિયા|ડેમ/i],
      ['Ch 3: History & Freedom Movement', /1857|1930|1942|1947|1950|1789|dandi|quit india|gandhi|shah jahan|babur|ashoka|chanakya|ambedkar|patel|mughal|pyramid|egypt|mesopotamia|harappa|mohenjo|lothal|vande mataram|બારડોલી|મોઢેરા|1 મે 1960|apartheid|akbarnama|cuneiform/i],
      ['Ch 4: Civics, Polity & Economics', /democracy|parliament|president|supreme court|article 17|directive|gdp|rbi|1991|cpi|demand|fundamental|constitution|teacher|doctor|postman|train|festival|diwali|family|શ્વેત|નીતિ આયોગ/i],
    ],
  },

  Gujarati: {
    __default__: [
      ['પાઠ 1: સમાનાર્થી શબ્દો', /સમાનાર્થી/i],
      ['પાઠ 2: વિરુદ્ધાર્થી શબ્દો', /વિરુદ્ધાર્થી/i],
      ['પાઠ 3: ગુજરાતી સાહિત્ય અને કવિઓ', /આદિકવિ|રાષ્ટ્રીય શાયર|સરસ્વતીચંદ્ર|માનવીની ભવાઈ|જ્ઞાનપીઠ|સત્યના પ્રયોગો|પાટણ|આખ્યાન|ગરવી ગુજરાત|કલાપી|વૈષ્ણવ જન|મેઘાણી|પન્નાલાલ|નરસિંહ|ગોવર્ધનરામ|પ્રેમાનંદ|નર્મદ|ઉમાશંકર|કનૈયાલાલ/i],
      ['પાઠ 4: વ્યાકરણ, રૂઢિપ્રયોગ અને ગુજરાત', /રૂઢિપ્રયોગ|કહેવત|સંધિ|સમાસ|અલંકાર|છંદ|સર્વનામ|વિશેષણ|મૂળાક્ષર|ગાંધીનગર|સુરત|અમદાવાદ|ગિરનાર|નર્મદા|સોમનાથ|ગીર|કલરવ|કલ્લોલ|સફરજન|કેળું|મોર|ગાય|ઘુવડ/i],
    ],
  },

  Hindi: {
    __default__: [
      ['पाठ 1: पर्यायवाची शब्द', /पर्यायवाची/i],
      ['पाठ 2: विलोम शब्द', /विलोम|उल्टा/i],
      ['पाठ 3: हिंदी साहित्य और कवि', /तुलसीदास|प्रेमचंद|जयशंकर|महादेवी|मैथिलीशरण|कबीरदास|सूरदास|निराला|कामायनी|ईदगाह|रामचरितमानस|नेताजी|कवि|लेखक|महाकाव्य|कहानी/i],
      ['पाठ 4: व्याकरण और मुहावरे', /मुहावर|संज्ञा|सर्वनाम|विशेषण|क्रिया|सर्वज्ञ|सूर्योदय|संधि|समास|अलंकार|वचन|स्त्रीलिंग|स्वर|कमल|सूरज|मोर|बाघ|पत्ते|किताब|परिश्रम/i],
    ],
  },

  'Computer & AI': {
    __default__: [
      ['Ch 1: Computer Hardware & Software', /cpu|ram|ssd|monitor|keyboard|mouse|printer|scanner|gpu|motherboard|operating system|compiler|interpreter|browser|git|hard disk|enter|spacebar|click|snack/i],
      ['Ch 2: Web Technologies & Databases', /html|css|javascript|react|node\.js|api|json|http|url|dns|sql|sqlite|select|primary key|index|java|kompozer|bluej|new|encapsulation/i],
      ['Ch 3: AI, Machine Learning & LLMs', /ai\b|artificial|machine learning|llm|rag|transformer|self-attention|overfitting|token|embedding|supervised|python|print\(|def |bias|training data|voice assistant/i],
      ['Ch 4: Cyber Safety & Algorithms', /phishing|encryption|firewall|2fa|malware|binary|algorithm|stack|queue|binary search|loop|flowchart|password|lifo|fifo/i],
    ],
  },
};

export function resolveTextbookChapter(standard, subject, prompt, explanation) {
  const bySubj = CHAPTER_CATALOG[subject];
  if (!bySubj) return 'Ch 1: Core Concepts';
  const list = bySubj[standard] || bySubj.__default__ || Object.values(bySubj)[0];
  const haystack = `${prompt || ''} ${explanation || ''}`;

  for (const [label, regex] of list) {
    if (regex.test(haystack)) return label;
  }
  return list[0][0];
}
