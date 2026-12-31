// 100% Free Local Textbook PDF → Playable MCQ Generator (₹0 API cost!)
// Extracts informative factual sentences and creates fill-in-the-blank MCQs with smart distractors.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

const STOP = new Set([
  'about', 'above', 'after', 'again', 'along', 'among', 'because', 'before', 'being',
  'below', 'between', 'both', 'could', 'doing', 'during', 'every', 'first', 'found',
  'given', 'great', 'having', 'hence', 'however', 'inside', 'known', 'large', 'later',
  'least', 'means', 'might', 'never', 'often', 'other', 'shall', 'should', 'since',
  'small', 'still', 'study', 'their', 'there', 'these', 'thing', 'think', 'those',
  'three', 'under', 'using', 'value', 'where', 'which', 'while', 'without', 'would',
]);

function extractSentences(text) {
  return text
    .replace(/\r/g, '\n')
    .replace(/\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?।])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 40 && s.length <= 180);
}

function collectKeywordPool(text) {
  const words = text.match(/[A-Za-z][A-Za-z0-9-]{4,18}/g) || [];
  const freq = new Map();
  for (const w of words) {
    const low = w.toLowerCase();
    if (STOP.has(low) || /^\d+$/.test(w)) continue;
    freq.set(w, (freq.get(w) || 0) + 1);
  }
  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([w]) => w);
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export async function generateMcqsFromPdf(filePath, { maxQuestions = 10 } = {}) {
  let rawText = '';
  try {
    const buffer = readFileSync(filePath);
    const pdfParse = require('pdf-parse/lib/pdf-parse.js');
    const parsed = await pdfParse(buffer);
    rawText = String(parsed.text || '').trim();
  } catch {
    return [];
  }

  if (rawText.length < 80) return [];

  const sentences = extractSentences(rawText);
  const keywordPool = collectKeywordPool(rawText);
  const poolLower = keywordPool.slice(0, 60);

  if (poolLower.length < 5) return [];

  const generated = [];
  const usedSentences = new Set();

  for (const sentence of sentences) {
    if (generated.length >= maxQuestions) break;
    if (usedSentences.has(sentence)) continue;

    // Pick a meaningful keyword appearing in this sentence
    const candidates = (sentence.match(/[A-Za-z][A-Za-z0-9-]{4,18}/g) || []).filter(
      (w) => !STOP.has(w.toLowerCase()) && !/^\d+$/.test(w)
    );
    if (candidates.length === 0) continue;

    // Prefer capitalized terms or longer scientific/chapter terms
    candidates.sort((a, b) => {
      const aCap = /^[A-Z]/.test(a) ? 2 : 0;
      const bCap = /^[A-Z]/.test(b) ? 2 : 0;
      return bCap + b.length * 0.1 - (aCap + a.length * 0.1);
    });

    const answer = candidates[0];
    const blanked = sentence.replace(new RegExp(`\\b${answer}\\b`), '________');
    if (blanked === sentence) continue;

    // Pick 3 unique distractors from the PDF's own vocabulary
    const distractors = [];
    for (const kw of shuffle(poolLower)) {
      if (kw.toLowerCase() === answer.toLowerCase()) continue;
      if (distractors.some((d) => d.toLowerCase() === kw.toLowerCase())) continue;
      distractors.push(kw);
      if (distractors.length >= 3) break;
    }
    if (distractors.length < 3) continue;

    const options = shuffle([answer, ...distractors]);
    const letters = ['A', 'B', 'C', 'D'];
    const correctIdx = options.indexOf(answer);

    generated.push({
      prompt: `Fill in the blank: ${blanked}`,
      option_a: options[0],
      option_b: options[1],
      option_c: options[2],
      option_d: options[3],
      correct_option: letters[correctIdx],
      explanation: `From your textbook PDF: "${sentence}"`,
    });
    usedSentences.add(sentence);
  }

  return generated;
}
