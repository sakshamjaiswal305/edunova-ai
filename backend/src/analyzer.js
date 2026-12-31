// 100% Free Local PDF Text Extraction & Structured Academic Summarizer
// Zero paid LLM APIs required! Uses pdf-parse + smart keyword/section extraction.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'that', 'this', 'with', 'are', 'from', 'was', 'were',
  'have', 'has', 'had', 'not', 'but', 'can', 'will', 'would', 'should', 'could',
  'their', 'there', 'they', 'them', 'then', 'than', 'also', 'more', 'most',
  'into', 'over', 'such', 'which', 'when', 'where', 'while', 'what', 'each',
  'using', 'used', 'use', 'based', 'between', 'through', 'these', 'those',
  'our', 'one', 'two', 'three', 'all', 'its', 'may', 'both', 'been', 'being',
  'about', 'after', 'before', 'other', 'only', 'some', 'many', 'very', 'well',
  'paper', 'study', 'show', 'shown', 'shows', 'figure', 'table', 'section',
]);

const GLOSSARY = [
  ['transformer', 'A neural architecture that processes all words in parallel using self-attention.'],
  ['self-attention', 'A mechanism letting every word weigh the relevance of every other word in a sentence.'],
  ['attention', 'Helps the model focus on the most important words when understanding or generating text.'],
  ['embedding', 'A numeric vector representing the meaning of a word, sentence, or document.'],
  ['rag', 'Retrieval-Augmented Generation: fetches real facts from documents before generating answers.'],
  ['overfitting', 'When a model memorizes training examples instead of learning patterns that generalize.'],
  ['neural network', 'Interconnected layers of artificial neurons that learn complex patterns from data.'],
  ['gradient descent', 'An optimization algorithm that iteratively lowers error to train a model.'],
  ['token', 'A word or sub-word chunk that a language model reads and generates.'],
  ['bleu', 'A standard score (0–100) comparing machine translations against human reference translations.'],
  ['encryption', 'Scrambles readable data into ciphertext so only authorized keys can unlock it.'],
  ['api', 'Application Programming Interface: rules allowing two software apps to exchange data.'],
  ['database', 'An organized store for saving, querying, and updating structured records.'],
  ['dataset', 'A collection of examples used to train, validate, or test a machine learning model.'],
  ['algorithm', 'A clear step-by-step procedure for solving a problem or performing a calculation.'],
  ['latency', 'The delay between sending a request and receiving the first response back.'],
  ['classification', 'Predicting which category or label an input belongs to.'],
  ['regression', 'Predicting a continuous numeric value such as price, score, or temperature.'],
];

function cleanText(raw) {
  return raw
    .replace(/\r/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function splitSentences(text) {
  return text
    .replace(/\n+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 30 && s.length <= 320 && /[a-zA-Z]{3,}/.test(s));
}

function extractKeywords(text, limit = 6) {
  const counts = new Map();
  const words = text.toLowerCase().match(/[a-z][a-z0-9-]{3,}/g) || [];
  for (const w of words) {
    if (STOP_WORDS.has(w) || /^\d+$/.test(w)) continue;
    counts.set(w, (counts.get(w) || 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([word]) => word.replace(/(^|-)([a-z])/g, (_, sep, ch) => sep + ch.toUpperCase()));
}

function scoreSentence(sentence, keywords) {
  const lower = sentence.toLowerCase();
  let score = 0;
  for (const kw of keywords) {
    if (lower.includes(kw.toLowerCase())) score += 2;
  }
  if (/(we propose|we introduce|our method|results show|we achieve|outperforms|demonstrate)/i.test(sentence)) {
    score += 3;
  }
  if (/\d+(\.\d+)?%|\bbleu\b|\bf1\b|\baccuracy\b/i.test(sentence)) score += 2;
  return score;
}

function pickSectionSentences(sentences, pattern, fallback, maxCount = 3) {
  const matched = sentences.filter((s) => pattern.test(s));
  const unique = [];
  for (const s of matched) {
    if (!unique.includes(s)) unique.push(s);
    if (unique.length >= maxCount) break;
  }
  return unique.length > 0 ? unique : fallback.slice(0, maxCount);
}

function formatFileSize(bytes) {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export async function analyzePdfFile(filePath, originalName, byteSize) {
  let rawText = '';
  let pageCount = 1;

  try {
    const buffer = readFileSync(filePath);
    // pdf-parse's root entry runs a test file when imported via ESM unless calling lib/pdf-parse.js
    const pdfParse = require('pdf-parse/lib/pdf-parse.js');
    const parsed = await pdfParse(buffer);
    rawText = cleanText(parsed.text || '');
    pageCount = Math.max(1, parsed.numpages || 1);
  } catch {
    // Fallback if PDF is scanned/encrypted or image-only
    rawText = '';
  }

  const baseTitle = originalName
    .replace(/\.pdf$/i, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (rawText.length < 40) {
    return {
      title: baseTitle || 'Uploaded Research Paper',
      authors: 'Local PDF Upload (Scanned / Image PDF)',
      fileSizeLabel: formatFileSize(byteSize),
      pageCount,
      keywords: ['PDF-Upload', 'Research', 'Local-Parser', 'EDUNOVA-AI'],
      shortSummary:
        'PDF uploaded successfully! This file contains very little selectable text (it may be scanned or image-based).',
      detailedSummary:
        'EDUNOVA AI ran a 100% free local text extraction on your PDF without sending it to any paid cloud API. Because no selectable text layer was detected, try uploading a text-based academic PDF for deeper summaries, methodology extraction, and keyword analysis.',
      objectives: ['Store uploaded document safely in local EDUNOVA AI storage', 'Allow future review and deletion from Admin Panel'],
      methodology: ['Local pdf-parse text inspection (₹0 cost, zero external APIs)'],
      results: [`Detected ${pageCount} page(s) • File size ${formatFileSize(byteSize)}`],
      takeaways: ['Use text-based PDFs (e.g., arXiv papers) for automatic keyword and objective extraction'],
      terms: [
        {
          term: 'OCR',
          definition: 'Optical Character Recognition converts images of text into searchable machine-readable text.',
        },
      ],
    };
  }

  const lines = rawText
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 4);
  const guessedTitle =
    lines[0] && lines[0].length <= 120 && !/^page\s+\d+/i.test(lines[0]) ? lines[0] : baseTitle;
  const guessedAuthors =
    lines[1] && lines[1].length <= 100 && /,|\band\b|university|institute|et al/i.test(lines[1])
      ? lines[1]
      : 'Extracted from Uploaded PDF';

  const sentences = splitSentences(rawText);
  const keywords = extractKeywords(rawText, 6);
  const ranked = [...sentences]
    .map((s) => ({ s, score: scoreSentence(s, keywords) }))
    .sort((a, b) => b.score - a.score)
    .map((item) => item.s);

  const shortSummary =
    ranked[0] || rawText.slice(0, 220) + (rawText.length > 220 ? '…' : '');
  const detailedSummary =
    ranked.slice(0, 3).join(' ') ||
    rawText.slice(0, 480) + (rawText.length > 480 ? '…' : '');

  const objectives = pickSectionSentences(
    sentences,
    /\b(aim|goal|objective|purpose|address|propose|introduce|investigate|seek to)\b/i,
    ranked.slice(0, 3),
    3
  );
  const methodology = pickSectionSentences(
    sentences,
    /\b(method|approach|architecture|model|algorithm|dataset|train|layer|framework|pipeline|technique)\b/i,
    ranked.slice(1, 4),
    3
  );
  const results = pickSectionSentences(
    sentences,
    /\b(result|achieve|outperform|improv|accura|score|bleu|f1|conclu|evaluat|experiment|%|\d+\.\d+)\b/i,
    ranked.slice(2, 5),
    3
  );
  const takeaways = pickSectionSentences(
    sentences,
    /\b(conclusion|future|impact|demonstrate|enable|effective|significant|foundation|important)\b/i,
    [
      `Focuses heavily on ${keywords.slice(0, 3).join(', ') || 'core domain concepts'}.`,
      `Processed ${pageCount} page(s) completely locally at ₹0 API cost.`,
    ],
    2
  );

  const lowerText = rawText.toLowerCase();
  const matchedTerms = GLOSSARY.filter(([term]) => lowerText.includes(term))
    .slice(0, 4)
    .map(([term, definition]) => ({
      term: term.replace(/(^|\s|-)\S/g, (m) => m.toUpperCase()),
      definition,
    }));

  if (matchedTerms.length === 0 && keywords.length > 0) {
    matchedTerms.push({
      term: keywords[0],
      definition: `High-frequency technical concept appearing prominently across this ${pageCount}-page paper.`,
    });
  }

  return {
    title: guessedTitle.slice(0, 140),
    authors: guessedAuthors.slice(0, 120),
    fileSizeLabel: formatFileSize(byteSize),
    pageCount,
    keywords,
    shortSummary,
    detailedSummary,
    objectives,
    methodology,
    results,
    takeaways,
    terms: matchedTerms,
  };
}
