// Extended Curriculum Question Bank:
// - Std 1 to Std 4 (Maths, Science, English, Social Studies, Gujarati, Hindi)
// - Std 5 to Std 10 (Gujarati, Hindi)
// - Std 11 to Std 12 (Maths, Science, English, Social Studies, Gujarati, Hindi)
// Format: [standard, subject, prompt, A, B, C, D, correctOption, explanation]

export const EXTRA_CURRICULUM_QUESTIONS = [
  // ==================== STD 1 ====================
  ['Std 1', 'Maths', 'What is 5 + 3?', '6', '7', '8', '9', 'C', 'Counting 3 forward from 5 gives 6, 7, 8.'],
  ['Std 1', 'Maths', 'Which number comes right after 19?', '18', '20', '21', '10', 'B', 'After 19 comes 20.'],
  ['Std 1', 'Science', 'Which part of our body helps us see?', 'Ears', 'Nose', 'Eyes', 'Hands', 'C', 'We use our eyes to see colors, shapes, and people.'],
  ['Std 1', 'Science', 'Which animal says "Meow"?', 'Dog', 'Cat', 'Cow', 'Duck', 'B', 'A cat makes the "meow" sound.'],
  ['Std 1', 'English', 'Which letter comes right after "D"?', 'C', 'E', 'F', 'B', 'B', 'In the English alphabet: A, B, C, D, E.'],
  ['Std 1', 'English', 'What is the opposite of "Big"?', 'Tall', 'Small', 'Fast', 'Hot', 'B', 'The opposite of big is small.'],
  ['Std 1', 'Social Studies', 'Who teaches us in a classroom at school?', 'Doctor', 'Teacher', 'Pilot', 'Chef', 'B', 'A teacher helps students read, write, and learn at school.'],
  ['Std 1', 'Social Studies', 'Which traffic light color tells cars to STOP?', 'Green', 'Yellow', 'Red', 'Blue', 'C', 'Red light means stop, yellow means wait, green means go.'],
  ['Std 1', 'Gujarati', 'ગુજરાતી મૂળાક્ષરમાં પ્રથમ અક્ષર (સ્વર) કયો છે?', 'ક', 'અ', 'મ', 'પ', 'B', 'ગુજરાતી સ્વરમાળાની શરૂઆત "અ" થી થાય છે.'],
  ['Std 1', 'Gujarati', '"સફરજન" નો રંગ સામાન્ય રીતે કેવો હોય છે?', 'વાદળી', 'લાલ', 'કાળો', 'જાંબલી', 'B', 'પાકેલું સફરજન સામાન્ય રીતે લાલ રંગનું હોય છે.'],
  ['Std 1', 'Hindi', 'हिंदी वर्णमाला का पहला स्वर कौन-सा है?', 'क', 'अ', 'ग', 'न', 'B', 'हिंदी स्वरमाला की शुरुआत "अ" से होती है।'],
  ['Std 1', 'Hindi', 'हमें रोशनी और गर्मी दिन में किससे मिलती है?', 'चाँद', 'सूरज', 'तारे', 'बादल', 'B', 'दिन में सूरज से हमें प्रकाश और गर्मी मिलती है।'],

  // ==================== STD 2 ====================
  ['Std 2', 'Maths', 'What is 14 - 6?', '6', '7', '8', '9', 'C', '14 minus 6 equals 8.'],
  ['Std 2', 'Maths', 'How many sides does a triangle have?', '2', '3', '4', '5', 'B', 'A triangle always has 3 sides and 3 corners.'],
  ['Std 2', 'Science', 'Which animal is called the "King of the Jungle"?', 'Rabbit', 'Lion', 'Goat', 'Sheep', 'B', 'The lion is famously called the King of the Jungle.'],
  ['Std 2', 'Science', 'What do plants need to grow well?', 'Sunlight and water', 'Toys', 'Plastic', 'Smoke', 'A', 'Plants need sunlight, water, air, and soil to grow.'],
  ['Std 2', 'English', 'Choose the correct vowel from the list:', 'B', 'K', 'A', 'T', 'C', 'The 5 English vowels are A, E, I, O, U.'],
  ['Std 2', 'English', 'What is the plural of "Cat"?', 'Cat', 'Cats', 'Cates', 'Catts', 'B', 'We add "-s" to "cat" to make the plural "cats".'],
  ['Std 2', 'Social Studies', 'How many days are there in one week?', '5', '6', '7', '8', 'C', 'A week has 7 days from Monday to Sunday.'],
  ['Std 2', 'Social Studies', 'Who treats sick people in a hospital?', 'Carpenter', 'Doctor', 'Farmer', 'Postman', 'B', 'Doctors examine and treat patients to help them recover.'],
  ['Std 2', 'Gujarati', '"મોર" શું છે?', 'ફળ', 'રાષ્ટ્રીય પક્ષી', 'શાકભાજી', 'વાહન', 'B', 'મોર ભારતનું રાષ્ટ્રીય પક્ષી છે.'],
  ['Std 2', 'Gujarati', '"દિવસ" નો વિરુદ્ધાર્થી શબ્દ કયો છે?', 'સવાર', 'રાત', 'બપોર', 'સાંજ', 'B', 'દિવસનો વિરુદ્ધાર્થી શબ્દ "રાત" છે.'],
  ['Std 2', 'Hindi', '"दिन" का विलोम (उल्टा) शब्द क्या है?', 'सुबह', 'रात', 'धूप', 'शाम', 'B', 'दिन का उल्टा अर्थ वाला शब्द "रात" है।'],
  ['Std 2', 'Hindi', 'भारत का राष्ट्रीय पक्षी कौन-सा है?', 'कौवा', 'मोर', 'कबूतर', 'तोता', 'B', 'मोर भारत का राष्ट्रीय पक्षी है।'],

  // ==================== STD 3 ====================
  ['Std 3', 'Maths', 'What is 6 × 4?', '20', '22', '24', '28', 'C', '6 added 4 times gives 24.'],
  ['Std 3', 'Maths', 'How many minutes are in 1 hour?', '30', '45', '60', '100', 'C', 'One full hour equals 60 minutes.'],
  ['Std 3', 'Science', 'Which sense organ helps us smell flowers?', 'Tongue', 'Skin', 'Nose', 'Ear', 'C', 'Our nose detects smells and fragrances.'],
  ['Std 3', 'Science', 'Which of these is a solid?', 'Water', 'Milk', 'Ice', 'Steam', 'C', 'Ice is the solid state of water.'],
  ['Std 3', 'English', 'Which word is a verb (action word)?', 'Table', 'Jump', 'Blue', 'Happy', 'B', '"Jump" shows an action, so it is a verb.'],
  ['Std 3', 'English', 'Choose the correct article: "I ate ___ apple."', 'a', 'an', 'the', 'none', 'B', 'Use "an" before words starting with a vowel sound like "apple".'],
  ['Std 3', 'Social Studies', 'Which direction does the Sun rise from?', 'West', 'North', 'East', 'South', 'C', 'The Sun rises in the East and sets in the West.'],
  ['Std 3', 'Social Studies', 'Which festival is called the Festival of Lights?', 'Holi', 'Diwali', 'Eid', 'Christmas', 'B', 'Diwali is celebrated across India with lamps (diyas) and lights.'],
  ['Std 3', 'Gujarati', '"નાનું" નો વિરુદ્ધાર્થી શબ્દ કયો છે?', 'પાતળું', 'મોટું', 'ઊંચું', 'સુંદર', 'B', 'નાનું નો વિરુદ્ધાર્થી શબ્દ "મોટું" થાય છે.'],
  ['Std 3', 'Gujarati', 'ગુજરાતનું પાટનગર (રાજધાની) કયું છે?', 'સુરત', 'રાજકોટ', 'ગાંધીનગર', 'વડોદરા', 'C', 'ગાંધીનગર ગુજરાત રાજ્યનું પાટનગર છે.'],
  ['Std 3', 'Hindi', '"छोटा" का विलोम शब्द क्या है?', 'पतला', 'बड़ा', 'ऊँचा', 'नया', 'B', 'छोटा का विलोम शब्द "बड़ा" होता है।'],
  ['Std 3', 'Hindi', 'पेड़-पौधों के पत्ते आमतौर पर किस रंग के होते हैं?', 'लाल', 'हरे', 'नीले', 'पीले', 'B', 'क्लोरोफिल के कारण पत्ते हरे रंग के होते हैं।'],

  // ==================== STD 4 ====================
  ['Std 4', 'Maths', 'What is 72 ÷ 8?', '7', '8', '9', '10', 'C', '8 × 9 = 72, so 72 ÷ 8 = 9.'],
  ['Std 4', 'Maths', 'What is the place value of 5 in 3,542?', '5', '50', '500', '5000', 'C', 'The digit 5 is in the hundreds place, so its value is 500.'],
  ['Std 4', 'Science', 'Which organ pumps blood through our body?', 'Lungs', 'Brain', 'Heart', 'Stomach', 'C', 'The heart acts as a muscular pump circulating blood everywhere.'],
  ['Std 4', 'Science', 'Which animal lays eggs?', 'Cow', 'Dog', 'Hen', 'Cat', 'C', 'Hens and other birds reproduce by laying eggs.'],
  ['Std 4', 'English', 'Choose the past tense of "Play":', 'Plays', 'Playing', 'Played', 'Player', 'C', 'Adding "-ed" forms the past tense "played".'],
  ['Std 4', 'English', 'Which word is a pronoun?', 'School', 'She', 'Run', 'Green', 'B', '"She" replaces a girl’s or woman’s name, so it is a pronoun.'],
  ['Std 4', 'Social Studies', 'Which is the national river of India?', 'Narmada', 'Ganga', 'Sabarmati', 'Tapi', 'B', 'The Ganga is recognized as the national river of India.'],
  ['Std 4', 'Social Studies', 'Who is known as the Father of the Nation in India?', 'Bhagat Singh', 'Mahatma Gandhi', 'Subhas Bose', 'Tilak', 'B', 'Mahatma Gandhi led India’s non-violent freedom movement.'],
  ['Std 4', 'Gujarati', '"સૂર્ય" નો સમાનાર્થી શબ્દ કયો છે?', 'ચંદ્ર', 'રવિ', 'તારો', 'વાદળ', 'B', 'સૂર્યના સમાનાર્થી શબ્દોમાં રવિ, ભાનુ, અને દિવાકરનો સમાવેશ થાય છે.'],
  ['Std 4', 'Gujarati', 'ગુજરાતીમાં "ગાય, ભેંસ, બકરી" કયા શબ્દજૂથમાં આવે?', 'પક્ષીઓ', 'પ્રાણીઓ', 'ફળો', 'ફૂલો', 'B', 'ગાય, ભેંસ અને બકરી પાલતુ પ્રાણીઓ છે.'],
  ['Std 4', 'Hindi', '"सूरज" का पर्यायवाची शब्द कौन-सा है?', 'चाँद', 'रवि', 'तारा', 'हवा', 'B', 'सूरज के पर्यायवाची शब्द रवि, सूर्य और दिनकर हैं।'],
  ['Std 4', 'Hindi', '"किताब" शब्द का बहुवचन क्या होगा?', 'किताब', 'किताबें', 'किताबी', 'किताबों', 'B', 'किताब का सामान्य बहुवचन रूप "किताबें" है।'],

  // ==================== STD 5 (Gujarati & Hindi) ====================
  ['Std 5', 'Gujarati', '"સત્ય" નો વિરુદ્ધાર્થી શબ્દ કયો છે?', 'સાચું', 'અસત્ય', 'પ્રેમ', 'ધર્મ', 'B', 'સત્ય નો વિરુદ્ધાર્થી "અસત્ય" (જૂઠ) થાય છે.'],
  ['Std 5', 'Gujarati', '"હું શાળાએ જાઉં છું." — આ વાક્યમાં સર્વનામ કયું છે?', 'શાળાએ', 'હું', 'જાઉં', 'છું', 'B', 'નામને બદલે વપરાતો શબ્દ "હું" સર્વનામ છે.'],
  ['Std 5', 'Hindi', '"आकाश" का पर्यायवाची शब्द कौन-सा है?', 'धरती', 'गगन', 'नदी', 'पर्वत', 'B', 'आकाश को गगन, नभ और अंबर भी कहते हैं।'],
  ['Std 5', 'Hindi', '"राजा" शब्द का स्त्रीलिंग क्या होगा?', 'राजकुमार', 'रानी', 'राजमहल', 'मंत्री', 'B', 'राजा का स्त्रीलिंग रूप "रानी" है।'],

  // ==================== STD 6 (Gujarati & Hindi) ====================
  ['Std 6', 'Gujarati', '"પાણી" નો સમાનાર્થી શબ્દ કયો છે?', 'અગ્નિ', 'જળ', 'વાયુ', 'આકાશ', 'B', 'પાણીના સમાનાર્થી શબ્દોમાં જળ, નીર અને વારિનો સમાવેશ થાય છે.'],
  ['Std 6', 'Gujarati', '"આભ આંબવું" રૂઢિપ્રયોગનો અર્થ શું થાય?', 'ખૂબ ઊંઘવું', 'ખૂબ ઊંચી સફળતા મેળવવી', 'રડી પડવું', 'દોડી જવું', 'B', 'આભ આંબવું એટલે અસાધારણ પ્રગતિ કે સિદ્ધિ મેળવવી.'],
  ['Std 6', 'Hindi', '"परिश्रम" शब्द का अर्थ क्या है?', 'आलस्य', 'मेहनत', 'गुस्सा', 'नींद', 'B', 'परिश्रम का अर्थ कड़ी मेहनत होता है।'],
  ['Std 6', 'Hindi', '"नौ दो ग्यारह होना" मुहावरे का अर्थ क्या है?', 'गिनती करना', 'भाग जाना', 'सो जाना', 'खाना खाना', 'B', 'इस मुहावरे का अर्थ डरकर तुरंत भाग जाना है।'],

  // ==================== STD 7 (Gujarati & Hindi) ====================
  ['Std 7', 'Gujarati', '"વિદ્યા + અર્થી" ની સંધિ શું થાય?', 'વિદ્યાર્થી', 'વિદ્યાઅર્થી', 'વિદ્યથી', 'વિદ્યાથી', 'A', 'આ + અ = આ થાય છે, તેથી "વિદ્યાર્થી" સાચો શબ્દ છે.'],
  ['Std 7', 'Gujarati', 'ગુજરાતના કયા શહેરને "ડાયમંડ સિટી" કહેવાય છે?', 'અમદાવાદ', 'સુરત', 'ભાવનગર', 'જામનગર', 'B', 'હીરા ઉદ્યોગને લીધે સુરતને ડાયમંડ સિટી તરીકે ઓળખવામાં આવે છે.'],
  ['Std 7', 'Hindi', '"सूर्य + उदय" की संधि क्या होगी?', 'सूर्योदय', 'सूर्यदय', 'सूरजउदय', 'सूर्यादय', 'A', 'अ + उ = ओ (गुण संधि) → सूर्योदय।'],
  ['Std 7', 'Hindi', '"जो सब कुछ जानता हो" — उसे एक शब्द में क्या कहते हैं?', 'अल्पज्ञ', 'सर्वज्ञ', 'मूर्ख', 'विद्वान', 'B', 'सब कुछ जानने वाले को "सर्वज्ञ" कहते हैं।'],

  // ==================== STD 8 (Gujarati & Hindi) ====================
  ['Std 8', 'Gujarati', '"માતા-પિતા" કયો સમાસ છે?', 'તત્પુરુષ', 'દ્વંદ્વ', 'કર્મધારય', 'દ્વિગુ', 'B', 'માતા અને પિતા — બંને પદ સમાન મહત્વના હોય તો દ્વંદ્વ સમાસ થાય.'],
  ['Std 8', 'Gujarati', 'ગુજરાતી ભાષાના "આદિકવિ" તરીકે કોને ઓળખવામાં આવે છે?', 'નર્મદ', 'નરસિંહ મહેતા', 'પ્રેમાનંદ', 'દલપતરામ', 'B', 'ભક્તકવિ નરસિંહ મહેતા ગુજરાતી ભાષાના આદિકવિ ગણાય છે.'],
  ['Std 8', 'Hindi', '"माता-पिता" में कौन-सा समास है?', 'द्विगु', 'द्वंद्व', 'कर्मधारय', 'अव्ययीभाव', 'B', 'माता और पिता दोनों पद प्रधान होने से यह द्वंद्व समास है।'],
  ['Std 8', 'Hindi', 'राष्ट्रकवि मैथिलीशरण गुप्त किस भाषा के प्रसिद्ध कवि थे?', 'अंग्रेजी', 'हिंदी', 'तमिल', 'फ्रेंच', 'B', 'मैथिलीशरण गुप्त हिंदी साहित्य के प्रमुख राष्ट्रकवि थे।'],

  // ==================== STD 9 (Gujarati & Hindi) ====================
  ['Std 9', 'Gujarati', '"સૂર્ય જેવો તેજસ્વી" — આમાં કયો અલંકાર છે?', 'ઉપમા', 'રૂપક', 'શ્લેષ', 'યમક', 'A', '"જેવો" શબ્દ દ્વારા સરખામણી કરવામાં આવી હોવાથી ઉપમા અલંકાર છે.'],
  ['Std 9', 'Gujarati', 'ઝવેરચંદ મેઘાણીને ગાંધીજીએ કયું બિરુદ આપ્યું હતું?', 'મહાકવિ', 'રાષ્ટ્રીય શાયર', 'કવિસમ્રાટ', 'આદિકવિ', 'B', 'મહાત્મા ગાંધીએ ઝવેરચંદ મેઘાણીને "રાષ્ટ્રીય શાયર" નું બિરુદ આપ્યું હતું.'],
  ['Std 9', 'Hindi', '"मुंशी प्रेमचंद" की प्रसिद्ध कहानी कौन-सी है?', 'ईदगाह', 'गीतांजलि', 'कामायनी', 'महाभारत', 'A', '"ईदगाह" मुंशी प्रेमचंद की अत्यंत प्रसिद्ध कहानी है।'],
  ['Std 9', 'Hindi', '"कनक कनक ते सौ गुनी" में कौन-सा अलंकार है?', 'उपमा', 'यमक', 'रूपक', 'अनुप्रास', 'B', 'यहाँ "कनक" शब्द दो बार अलग-अलग अर्थों (सोना, धतूरा) में आया है, इसलिए यमक अलंकार है।'],

  // ==================== STD 10 (Gujarati & Hindi) ====================
  ['Std 10', 'Gujarati', '"ચોરની દાઢીમાં તણખલું" કહેવતનો સાચો અર્થ શું છે?', 'ગુનેગાર પોતે જ શંકામાં આવી જાય', 'ખૂબ પૈસા મળવા', 'સુંદર દાઢી હોવી', 'નદી પાર કરવી', 'A', 'અપરાધી વ્યક્તિ પોતાની વર્તણૂકથી જ પકડાઈ જાય છે.'],
  ['Std 10', 'Gujarati', '"ગાંધીજીની આત્મકથા" નું નામ શું છે?', 'સરસ્વતીચંદ્ર', 'સત્યના પ્રયોગો', 'માનવીની ભવાઈ', 'પાટણની પ્રભુતા', 'B', 'મહાત્મા ગાંધીજીની વિશ્વપ્રસિદ્ધ આત્મકથા "સત્યના પ્રયોગો" છે.'],
  ['Std 10', 'Hindi', 'तुलसीदास जी द्वारा रचित महाकाव्य कौन-सा है?', 'रामायण', 'रामचरितमानस', 'महाभारत', 'पद्मावत', 'B', 'गोस्वामी तुलसीदास ने अवधी भाषा में "रामचरितमानस" की रचना की।'],
  ['Std 10', 'Hindi', '"अलंकार" शब्द का शाब्दिक अर्थ क्या है?', 'ज्ञान', 'आभूषण (गहना)', 'युद्ध', 'यात्रा', 'B', 'जैसे आभूषण शरीर की शोभा बढ़ाते हैं, वैसे ही अलंकार काव्य की शोभा बढ़ाते हैं।'],

  // ==================== STD 11 ====================
  ['Std 11', 'Maths', 'What is the derivative of sin(x) with respect to x?', '-sin(x)', 'cos(x)', '-cos(x)', 'tan(x)', 'B', 'The fundamental calculus rule states d/dx[sin(x)] = cos(x).'],
  ['Std 11', 'Maths', 'How many subsets does a set with 3 elements have?', '3', '6', '8', '9', 'C', 'A set with n elements has 2ⁿ subsets → 2³ = 8 subsets.'],
  ['Std 11', 'Science', 'What is the dimensional formula of Velocity?', '[M⁰ L¹ T⁻¹]', '[M¹ L¹ T⁻²]', '[M⁰ L² T⁻¹]', '[M¹ L⁰ T⁻¹]', 'A', 'Velocity = Displacement / Time = [L¹ T⁻¹].'],
  ['Std 11', 'Science', 'What is the value of Avogadro’s constant?', '6.022 × 10²³', '3.0 × 10⁸', '9.81', '1.6 × 10⁻¹⁹', 'A', 'One mole contains approximately 6.022 × 10²³ particles.'],
  ['Std 11', 'English', 'Choose the correct conditional: "If it rains, we ___ stay home."', 'will', 'would have', 'had', 'were', 'A', 'First conditional pairs simple present ("rains") with "will + base verb".'],
  ['Std 11', 'English', 'What is the meaning of the phrase "Once in a blue moon"?', 'Every day', 'Very rarely', 'At midnight', 'In summer', 'B', '"Once in a blue moon" means something that happens very rarely.'],
  ['Std 11', 'Social Studies', 'What does the Law of Demand generally state?', 'Higher price → higher demand', 'Higher price → lower demand', 'Price does not matter', 'Supply equals zero', 'B', 'All else equal, as price rises, quantity demanded falls.'],
  ['Std 11', 'Social Studies', 'Who wrote the famous ancient treatise "Arthashastra"?', 'Kalidasa', 'Chanakya (Kautilya)', 'Aryabhata', 'Banabhatta', 'B', 'Kautilya (Chanakya) authored Arthashastra on statecraft and economics.'],
  ['Std 11', 'Gujarati', '"સરસ્વતીચંદ્ર" મહાનવલકથાના લેખક કોણ છે?', 'ગોવર્ધનરામ ત્રિપાઠી', 'પન્નાલાલ પટેલ', 'કનૈયાલાલ મુનશી', 'ઉમાશંકર જોશી', 'A', 'ગોવર્ધનરામ ત્રિપાઠીએ ચાર ભાગમાં "સરસ્વતીચંદ્ર" લખી છે.'],
  ['Std 11', 'Gujarati', 'ગુજરાતીમાં "છંદશાસ્ત્ર" ના બે મુખ્ય પ્રકાર કયા છે?', 'સમાસ અને સંધિ', 'અક્ષરમેળ અને માત્રામેળ', 'ગદ્ય અને પદ્ય', 'નામ અને ક્રિયાપદ', 'B', 'છંદના મુખ્ય બે પ્રકાર અક્ષરમેળ છંદ અને માત્રામેળ છંદ છે.'],
  ['Std 11', 'Hindi', 'हिंदी साहित्य का "स्वर्ण युग" किस काल को कहा जाता है?', 'आदिकाल', 'भक्तिकाल', 'रीतिकाल', 'आधुनिक काल', 'B', 'कबीर, सूर, तुलसी और मीरा जैसे कवियों के कारण भक्तिकाल स्वर्ण युग कहलाता है।'],
  ['Std 11', 'Hindi', '"कामायनी" महाकाव्य के रचयिता कौन हैं?', 'जयशंकर प्रसाद', 'निराला', 'महादेवी वर्मा', 'प्रेमचंद', 'A', 'जयशंकर प्रसाद छायावाद युग के महान कवि थे जिन्होंने "कामायनी" लिखी।'],

  // ==================== STD 12 ====================
  ['Std 12', 'Maths', 'What is the integral ∫ 2x dx?', 'x + C', 'x² + C', '2x² + C', 'x³/3 + C', 'B', 'Because the derivative of x² is 2x, its indefinite integral is x² + C.'],
  ['Std 12', 'Maths', 'If A is a 2×2 identity matrix, what is det(A)?', '0', '1', '2', '-1', 'B', 'The determinant of any identity matrix I is always 1.'],
  ['Std 12', 'Science', 'What is the SI unit of electric charge?', 'Ampere', 'Volt', 'Coulomb', 'Ohm', 'C', 'Electric charge is measured in Coulombs (C).'],
  ['Std 12', 'Science', 'Which biomolecule stores genetic information in living cells?', 'Starch', 'DNA', 'Cellulose', 'Cholesterol', 'B', 'DNA (Deoxyribonucleic Acid) carries hereditary genetic instructions.'],
  ['Std 12', 'English', 'Identify the figure of speech: "All the world’s a stage."', 'Simile', 'Metaphor', 'Oxymoron', 'Alliteration', 'B', 'A direct comparison without "like" or "as" is a metaphor.'],
  ['Std 12', 'English', 'Choose the synonym of "Ubiquitous":', 'Rare', 'Everywhere', 'Hidden', 'Temporary', 'B', '"Ubiquitous" means present, appearing, or found everywhere.'],
  ['Std 12', 'Social Studies', 'Which central bank controls monetary policy in India?', 'SBI', 'RBI', 'NABARD', 'SEBI', 'B', 'The Reserve Bank of India (RBI) regulates currency and monetary policy.'],
  ['Std 12', 'Social Studies', 'In which year did India launch major economic liberalization reforms?', '1975', '1984', '1991', '2002', 'C', 'India introduced LPG (Liberalization, Privatization, Globalization) reforms in 1991.'],
  ['Std 12', 'Gujarati', '"માનવીની ભવાઈ" નવલકથાના લેખક કોણ છે?', 'પન્નાલાલ પટેલ', 'નર્મદ', 'મેઘાણી', 'કાકાસાહેબ કાલેલકર', 'A', 'જ્ઞાનપીઠ એવોર્ડ વિજેતા પન્નાલાલ પટેલે "માનવીની ભવાઈ" લખી હતી.'],
  ['Std 12', 'Gujarati', 'ગુજરાતી ભાષાના કયા સાહિત્યકારને પ્રથમ જ્ઞાનપીઠ એવોર્ડ મળ્યો હતો?', 'ઉમાશંકર જોશી', 'રાજેન્દ્ર શાહ', 'રઘુવીર ચૌધરી', 'સુરેશ જોશી', 'A', 'કવિ ઉમાશંકર જોશીને "નિશીથ" કાવ્યસંગ્રહ માટે પ્રથમ ગુજરાતી જ્ઞાનપીઠ એવોર્ડ મળ્યો હતો.'],
  ['Std 12', 'Hindi', '"अतीत के चलचित्र" किस प्रसिद्ध लेखिका की रचना है?', 'सुभद्रा कुमारी चौहान', 'महादेवी वर्मा', 'मन्नू भंडारी', 'कृष्णा सोबती', 'B', 'महादेवी वर्मा छायावाद की प्रमुख कवयित्री और गद्य लेखिका थीं।'],
  ['Std 12', 'Hindi', '"सापेक्ष" शब्द का विलोम क्या है?', 'अपक्ष', 'निरपेक्ष', 'सपक्ष', 'विपक्ष', 'B', 'सापेक्ष (relative) का विलोम "निरपेक्ष" (absolute/neutral) होता है।'],
];
