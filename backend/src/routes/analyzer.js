import { Router } from 'express';
import multer from 'multer';
import { mkdirSync, existsSync, unlinkSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { db } from '../db.js';
import { optionalAuth } from '../auth.js';
import { analyzePdfFile } from '../analyzer.js';
import { generateMcqsFromPdf } from '../mcqGenerator.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const uploadDir = process.env.UPLOAD_DIR
  ? resolve(process.cwd(), process.env.UPLOAD_DIR)
  : resolve(__dirname, '../../uploads');
mkdirSync(uploadDir, { recursive: true });

const maxMb = Number(process.env.MAX_PDF_MB) || 25;

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${safeName}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: maxMb * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/pdf' || /\.pdf$/i.test(file.originalname)) {
      cb(null, true);
    } else {
      cb(new Error('Only .pdf files are allowed.'));
    }
  },
});

const router = Router();

function formatPaper(row) {
  if (!row) return null;
  const safeParse = (str, fallback = []) => {
    try {
      return JSON.parse(str);
    } catch {
      return fallback;
    }
  };
  return {
    id: row.id,
    title: row.title,
    authors: row.authors,
    fileName: row.file_name,
    fileSizeLabel: row.file_size_label,
    pageCount: row.page_count,
    keywords: safeParse(row.keywords_json),
    shortSummary: row.short_summary,
    detailedSummary: row.detailed_summary,
    objectives: safeParse(row.objectives_json),
    methodology: safeParse(row.methodology_json),
    results: safeParse(row.results_json),
    takeaways: safeParse(row.takeaways_json),
    terms: safeParse(row.terms_json),
    isSample: Boolean(row.is_sample),
    hasDownload: Boolean(row.stored_path),
    createdAt: row.created_at,
  };
}

router.get('/papers', (_req, res) => {
  const rows = db
    .prepare('SELECT * FROM papers ORDER BY is_sample DESC, id DESC')
    .all();
  res.json({ papers: rows.map(formatPaper) });
});

router.get('/papers/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM papers WHERE id = ?').get(Number(req.params.id));
  if (!row) return res.status(404).json({ error: 'Paper not found.' });
  res.json({ paper: formatPaper(row) });
});

router.post('/papers/upload', optionalAuth, (req, res) => {
  upload.single('file')(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'Upload failed.' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'Please select a PDF file to analyze.' });
    }

    try {
      const analysis = await analyzePdfFile(
        req.file.path,
        req.file.originalname,
        req.file.size
      );

      const result = db
        .prepare(
          `INSERT INTO papers (
            user_id, title, authors, file_name, stored_path, file_size_label, page_count,
            keywords_json, short_summary, detailed_summary,
            objectives_json, methodology_json, results_json, takeaways_json, terms_json, is_sample
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`
        )
        .run(
          req.user?.id ?? null,
          analysis.title,
          analysis.authors,
          req.file.originalname,
          req.file.filename,
          analysis.fileSizeLabel,
          analysis.pageCount,
          JSON.stringify(analysis.keywords),
          analysis.shortSummary,
          analysis.detailedSummary,
          JSON.stringify(analysis.objectives),
          JSON.stringify(analysis.methodology),
          JSON.stringify(analysis.results),
          JSON.stringify(analysis.takeaways),
          JSON.stringify(analysis.terms)
        );

      const saved = db.prepare('SELECT * FROM papers WHERE id = ?').get(result.lastInsertRowid);
      res.status(201).json({ paper: formatPaper(saved) });
    } catch {
      res.status(500).json({ error: 'Failed to analyze PDF.' });
    }
  });
});

// 100% Free Textbook PDF → Auto-Generate Playable MCQs directly into SQLite!
router.post('/papers/generate-mcqs', optionalAuth, (req, res) => {
  upload.single('file')(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'Upload failed.' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'Please select a textbook chapter PDF file.' });
    }

    const board = String(req.body?.board || 'ALL').toUpperCase().trim();
    const medium = req.body?.medium === 'Gujarati' ? 'Gujarati' : req.body?.medium === 'BOTH' ? 'BOTH' : 'English';
    const standard = String(req.body?.standard || 'Std 10').trim();
    const subject = String(req.body?.subject || 'Science').trim();
    const chapter = String(req.body?.chapter || req.file.originalname.replace(/\.pdf$/i, '')).trim();
    const maxQuestions = Math.min(Math.max(Number(req.body?.count) || 10, 1), 25);

    try {
      const mcqs = await generateMcqsFromPdf(req.file.path, { maxQuestions });
      if (mcqs.length === 0) {
        return res.status(400).json({
          error:
            'Could not extract selectable text to generate MCQs. Make sure the PDF is text-based (not a scanned photo).',
        });
      }

      const insertQ = db.prepare(
        `INSERT INTO questions (board, medium, standard, subject, chapter, prompt, option_a, option_b, option_c, option_d, correct_option, explanation, coin_reward, xp_reward, time_limit_sec)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 20, 30, 20)`
      );
      for (const m of mcqs) {
        insertQ.run(
          ['CBSE', 'GSEB', 'ICSE', 'ALL'].includes(board) ? board : 'ALL',
          medium,
          standard,
          subject,
          chapter,
          m.prompt,
          m.option_a,
          m.option_b,
          m.option_c,
          m.option_d,
          m.correct_option,
          m.explanation
        );
      }

      res.status(201).json({
        added: mcqs.length,
        board,
        standard,
        subject,
        chapter,
        sample: mcqs.slice(0, 3),
      });
    } catch {
      res.status(500).json({ error: 'Failed to generate MCQs from PDF.' });
    }
  });
});

router.get('/papers/:id/download', (req, res) => {
  const row = db.prepare('SELECT * FROM papers WHERE id = ?').get(Number(req.params.id));
  if (!row || !row.stored_path) {
    return res.status(404).json({ error: 'No downloadable file attached to this entry.' });
  }
  const fullPath = resolve(uploadDir, row.stored_path);
  if (!existsSync(fullPath)) {
    return res.status(404).json({ error: 'Stored file missing on disk.' });
  }
  res.download(fullPath, row.file_name || 'paper.pdf');
});

router.delete('/papers/:id', optionalAuth, (req, res) => {
  const row = db.prepare('SELECT * FROM papers WHERE id = ?').get(Number(req.params.id));
  if (!row) return res.status(404).json({ error: 'Paper not found.' });
  if (row.is_sample && req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Only admins can delete built-in sample papers.' });
  }
  if (row.stored_path) {
    const fullPath = resolve(uploadDir, row.stored_path);
    if (existsSync(fullPath)) unlinkSync(fullPath);
  }
  db.prepare('DELETE FROM papers WHERE id = ?').run(row.id);
  res.json({ deleted: true });
});

// 100% Free: Generate playable Boss Battle MCQs straight from ANY analyzed Research Paper!
router.post('/papers/:id/battle', optionalAuth, (req, res) => {
  const row = db.prepare('SELECT * FROM papers WHERE id = ?').get(Number(req.params.id));
  if (!row) return res.status(404).json({ error: 'Paper not found.' });

  const paper = formatPaper(row);
  const pool = [];
  const addQ = (prompt, correct, distractors, explanation) => {
    const uniq = [correct, ...distractors.filter((d) => d && d !== correct)].slice(0, 4);
    while (uniq.length < 4) uniq.push(`Alternative concept ${uniq.length}`);
    const rotated = uniq.map((_, i) => uniq[(i + pool.length) % 4]);
    const letters = ['A', 'B', 'C', 'D'];
    pool.push({
      id: 900000 + row.id * 100 + pool.length,
      worldId: null,
      board: 'RESEARCH',
      medium: 'English',
      standard: 'Paper Battle',
      subject: paper.title.slice(0, 26),
      chapter: 'AI Research Paper',
      prompt,
      options: { A: rotated[0], B: rotated[1], C: rotated[2], D: rotated[3] },
      correctOption: letters[rotated.indexOf(correct)],
      explanation,
      coinReward: 25,
      xpReward: 40,
      timeLimitSec: 25,
    });
  };

  // 1) Terms definitions
  for (const t of paper.terms || []) {
    const otherDefs = (paper.terms || []).filter((x) => x.term !== t.term).map((x) => x.definition);
    addQ(
      `According to "${paper.title}", what does "${t.term}" mean?`,
      t.definition,
      [...otherDefs, 'Stores images on disk permanently', 'Compresses audio files without loss', 'Sorts numbers using bubble sort'],
      `${t.term}: ${t.definition}`
    );
  }

  // 2) Core keywords
  if (paper.keywords?.length >= 2) {
    addQ(
      `Which of these is a KEY keyword highlighted in "${paper.title}"?`,
      paper.keywords[0],
      ['Bubble Sort', 'Bluetooth Pairing', 'CSS Flexbox', 'SMTP Relay'],
      `Key keywords in this paper: ${paper.keywords.map((k) => `#${k}`).join(', ')}.`
    );
  }

  // 3) Objectives & results
  if (paper.objectives?.[0]) {
    addQ(
      `Which statement best reflects a primary OBJECTIVE of "${paper.title}"?`,
      paper.objectives[0],
      ['Replace all databases with flat text files', 'Design video game graphics shaders', 'Reduce keyboard manufacturing cost'],
      `Research objective: ${paper.objectives[0]}`
    );
  }
  if (paper.results?.[0]) {
    addQ(
      `Which RESULT was reported in "${paper.title}"?`,
      paper.results[0],
      ['0% improvement over random guessing', 'Battery life doubled on smartwatches', 'Eliminated need for internet routers'],
      `Reported result: ${paper.results[0]}`
    );
  }
  if (paper.takeaways?.[0]) {
    addQ(
      `What is a key TAKEAWAY from "${paper.title}"?`,
      paper.takeaways[0],
      ['Recurrence is always faster than attention', 'No data is needed to train AI models', 'HTML replaces machine learning entirely'],
      `Key takeaway: ${paper.takeaways[0]}`
    );
  }

  res.json({ paper: { id: paper.id, title: paper.title }, questions: pool.slice(0, 6) });
});

export default router;
