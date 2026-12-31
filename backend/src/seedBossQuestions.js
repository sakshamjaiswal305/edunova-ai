// Dedicated Boss-Wise Tiered Questions for EDUNOVA AI Boss Arena:
// - Easy   -> QuizBot (Basic MCQs, definitions & simple concepts)
// - Medium -> Knowledge Dragon (Concept-based, SQL, output prediction & application)
// - Hard   -> Time Guardian (Logical reasoning, normalization, tricky & scenario-based)
// Format: [tier, subject, chapter, prompt, A, B, C, D, correctOption, explanation]

export const BOSS_TIER_QUESTIONS = [
  // ==================== BOSS 1: QUIZBOT (EASY) ====================
  ['Easy', 'Computer & AI', 'Ch 5: Databases & SQL', 'What is DBMS?', 'Database Management System', 'Data Backup Management System', 'Digital Binary Memory Service', 'Direct Byte Mapping System', 'A', 'DBMS (Database Management System) is software to store, organize, and query data efficiently.'],
  ['Easy', 'Computer & AI', 'Ch 1: Computer Hardware & Devices', 'What does CPU stand for?', 'Central Processing Unit', 'Computer Power Unit', 'Control Program Utility', 'Core Panel Upload', 'A', 'CPU is the brain of the computer that executes instructions.'],
  ['Easy', 'Computer & AI', 'Ch 3: HTML, CSS & Web Basics', 'What does HTML stand for?', 'HyperText Markup Language', 'High Transfer Machine Link', 'Home Tool Main Layout', 'Hyper Thread Mode List', 'A', 'HTML defines the structure of web pages.'],
  ['Easy', 'Computer & AI', 'Ch 1: Computer Hardware & Devices', 'Which memory is volatile (cleared when power turns off)?', 'Hard Disk', 'SSD', 'RAM', 'ROM', 'C', 'RAM loses its stored data immediately when power is switched off.'],
  ['Easy', 'Computer & AI', 'Ch 5: Databases & SQL', 'A row in a relational database table is also called a:', 'Attribute', 'Tuple (Record)', 'Schema', 'Constraint', 'B', 'Each row represents one record (tuple), and each column is an attribute.'],
  ['Easy', 'Computer & AI', 'Ch 8: Cyber Safety & Security', 'Which protocol makes websites secure with HTTPS?', 'FTP', 'TLS / SSL', 'Telnet', 'SMTP', 'B', 'HTTPS encrypts web traffic using TLS/SSL certificates.'],
  ['Easy', 'Computer & AI', 'Ch 9: AI & Machine Learning Basics', 'Which of these is an example of Machine Learning?', 'Spam email filter', 'Wooden desk', 'Standard calculator', 'Light bulb', 'A', 'Spam filters learn from millions of emails to detect unwanted messages.'],
  ['Easy', 'Computer & AI', 'Ch 2: Software & Operating Systems', 'Which of these is an open-source Operating System?', 'Linux', 'Windows 11', 'macOS', 'iOS', 'A', 'Linux kernel is free and open-source software.'],
  ['Easy', 'Computer & AI', 'Ch 3: HTML, CSS & Web Basics', 'Which language is mainly used to style colors and layout of a webpage?', 'SQL', 'CSS', 'Python', 'C', 'B', 'CSS (Cascading Style Sheets) controls colors, fonts, spacing, and responsiveness.'],
  ['Easy', 'Computer & AI', 'Ch 5: Databases & SQL', 'Which key uniquely identifies every row in a database table?', 'Primary Key', 'Foreign Key', 'Duplicate Key', 'Temp Key', 'A', 'A Primary Key must be unique and NOT NULL for every record.'],

  // ==================== BOSS 2: KNOWLEDGE DRAGON (MEDIUM) ====================
  ['Medium', 'Computer & AI', 'Ch 5: Databases & SQL', 'Which SQL command removes a table completely (structure + data)?', 'DELETE', 'DROP', 'UPDATE', 'TRUNCATE', 'B', 'DROP TABLE permanently removes both the table rows and its schema definition.'],
  ['Medium', 'Computer & AI', 'Ch 5: Databases & SQL', 'Which SQL command removes all rows from a table while keeping the table structure?', 'DROP', 'TRUNCATE', 'ALTER', 'REMOVE', 'B', 'TRUNCATE empties all rows rapidly while preserving columns and schema.'],
  ['Medium', 'Computer & AI', 'Ch 6: Programming (Python & Java)', 'What is the output of Python expression: print(2 ** 3)?', '6', '8', '9', '5', 'B', 'The ** operator performs exponentiation: 2³ = 8.'],
  ['Medium', 'Computer & AI', 'Ch 6: Programming (Python & Java)', 'What is the output of Python: print(len("EDUNOVA"))?', '6', '7', '8', '9', 'B', 'E-D-U-N-O-V-A has exactly 7 characters.'],
  ['Medium', 'Computer & AI', 'Ch 5: Databases & SQL', 'Which SQL clause filters grouped aggregate results (like COUNT > 5)?', 'WHERE', 'HAVING', 'ORDER BY', 'GROUP BY', 'B', 'WHERE filters rows before grouping; HAVING filters groups after GROUP BY.'],
  ['Medium', 'Computer & AI', 'Ch 7: Algorithms & Data Structures', 'Which data structure is best for implementing Undo / Redo operations?', 'Queue', 'Stack', 'Linked List', 'Hash Table', 'B', 'Stacks follow LIFO (Last-In, First-Out), reversing the most recent action first.'],
  ['Medium', 'Computer & AI', 'Ch 4: JavaScript, React & Node.js', 'What does HTTP status code 404 mean?', 'Success', 'Unauthorized', 'Not Found', 'Server Error', 'C', '404 indicates the requested resource/URL does not exist on the server.'],
  ['Medium', 'Computer & AI', 'Ch 5: Databases & SQL', 'Which SQL JOIN returns only rows matching in BOTH tables?', 'LEFT JOIN', 'RIGHT JOIN', 'INNER JOIN', 'FULL OUTER JOIN', 'C', 'INNER JOIN returns strictly the intersection of matching rows.'],
  ['Medium', 'Computer & AI', 'Ch 9: AI & Machine Learning Basics', 'Which metric measures exactness of positive ML predictions?', 'Precision', 'Latency', 'Bitrate', 'Entropy', 'A', 'Precision = True Positives / (True Positives + False Positives).'],
  ['Medium', 'Computer & AI', 'Ch 6: Programming (Python & Java)', 'What is the output of: [1, 2, 3].length in JavaScript?', '2', '3', '4', 'undefined', 'B', 'Array has 3 elements, so .length returns 3.'],

  // ==================== BOSS 3: TIME GUARDIAN (HARD) ====================
  ['Hard', 'Computer & AI', 'Ch 5: Databases & SQL', 'Which normal form removes transitive dependency?', '1NF', '2NF', '3NF', '0NF', 'C', '3NF requires 2NF plus no non-key attribute transitively depending on the primary key.'],
  ['Hard', 'Computer & AI', 'Ch 5: Databases & SQL', 'Which normal form eliminates partial functional dependency on a composite key?', '1NF', '2NF', '3NF', 'BCNF', 'B', '2NF ensures every non-prime attribute depends on the WHOLE composite key.'],
  ['Hard', 'Computer & AI', 'Ch 5: Databases & SQL', 'In ACID database properties, what does "I" stand for?', 'Indexing', 'Isolation', 'Integrity', 'Inheritance', 'B', 'Isolation ensures concurrent transactions do not interfere with each other.'],
  ['Hard', 'Computer & AI', 'Ch 7: Algorithms & Data Structures', 'What is the worst-case time complexity of QuickSort?', 'O(n)', 'O(n log n)', 'O(n²)', 'O(log n)', 'C', 'Poor pivot selection (e.g., already sorted input) degrades QuickSort to O(n²).'],
  ['Hard', 'Computer & AI', 'Ch 7: Algorithms & Data Structures', 'Which traversal of a Binary Search Tree (BST) gives keys in sorted ascending order?', 'Preorder', 'Inorder', 'Postorder', 'Level-order', 'B', 'Inorder traversal (Left → Root → Right) visits BST nodes in sorted order.'],
  ['Hard', 'Computer & AI', 'Ch 2: Software & Operating Systems', 'Which condition is NOT one of the four Coffman conditions for Deadlock?', 'Mutual Exclusion', 'Hold and Wait', 'Preemption', 'Circular Wait', 'C', 'Deadlock requires NO preemption; if preemption is allowed, deadlock can be broken.'],
  ['Hard', 'Computer & AI', 'Ch 10: Transformers, LLMs & RAG', 'In Scaled Dot-Product Attention, why do we divide QKᵀ by √d_k?', 'To make output negative', 'To prevent vanishing gradients in softmax', 'To delete embeddings', 'To double GPU memory', 'B', 'Scaling keeps dot products from growing huge and pushing softmax into flat saturation regions.'],
  ['Hard', 'Computer & AI', 'Ch 9: AI & Machine Learning Basics', 'If a model has 99% training accuracy but only 60% test accuracy, it suffers from:', 'Underfitting', 'Overfitting', 'Zero bias', 'Normalization', 'B', 'Huge train-test gap signals memorization (high variance / overfitting).'],
  ['Hard', 'Computer & AI', 'Ch 4: JavaScript, React & Node.js', 'Which HTTP status code means "Too Many Requests (rate limited)"?', '401', '403', '429', '502', 'C', '429 Too Many Requests signals the client exceeded API rate limits.'],
  ['Hard', 'Computer & AI', 'Ch 7: Algorithms & Data Structures', 'A graph with V vertices and no cycles (connected tree) has how many edges?', 'V', 'V - 1', 'V + 1', '2V', 'B', 'Every connected acyclic graph (tree) with V vertices has exactly V - 1 edges.'],
];
