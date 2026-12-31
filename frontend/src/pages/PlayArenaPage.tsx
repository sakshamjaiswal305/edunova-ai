import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import type { BossItem, ChapterCount, QuestionItem, QuizCompleteResult, UserProfile } from '../types';
import { AvatarDisplay } from '../components/AvatarDisplay';

const OPTION_STYLES: Record<'A' | 'B' | 'C' | 'D', string> = {
  A: 'bg-emerald-500 hover:bg-emerald-600 border-emerald-300',
  B: 'bg-sky-500 hover:bg-sky-600 border-sky-300',
  C: 'bg-rose-500 hover:bg-rose-600 border-rose-300',
  D: 'bg-amber-500 hover:bg-amber-600 border-amber-300',
};

const PLAYER_MAX_HP = 100;
const BOSS_HIT_ON_WRONG = 20;

export function PlayArenaPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user, setUserDirect } = useAuth();

  const mode = params.get('mode') === 'boss' ? 'boss' : 'quiz';
  const bossSlug = params.get('boss');
  const paperId = params.get('paperId');
  const worldSlug = params.get('world');
  const board = params.get('board');
  const medium = params.get('medium');
  const standard = params.get('standard');
  const subject = params.get('subject');
  const chapter = params.get('chapter');
  const limitParam = Number(params.get('limit')) || (mode === 'boss' ? 8 : 10);

  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [chaptersList, setChaptersList] = useState<ChapterCount[]>([]);
  const [boss, setBoss] = useState<BossItem | null>(null);
  const [bossHp, setBossHp] = useState(100);
  const [playerHp, setPlayerHp] = useState(PLAYER_MAX_HP);
  const [lastHit, setLastHit] = useState<{ target: 'boss' | 'player'; text: string } | null>(null);
  const [paperTitle, setPaperTitle] = useState<string | null>(null);

  const [index, setIndex] = useState(0);
  const [combo, setCombo] = useState(1);
  const [maxCombo, setMaxCombo] = useState(1);
  const [timeLeft, setTimeLeft] = useState(20);
  const [selected, setSelected] = useState<'A' | 'B' | 'C' | 'D' | null>(null);
  const [answers, setAnswers] = useState<{ questionId: number; selectedOption: string }[]>([]);
  const [score, setScore] = useState(0);
  const [result, setResult] = useState<QuizCompleteResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setLoading(true);
    setPlayerHp(PLAYER_MAX_HP);
    setLastHit(null);
    setPaperTitle(null);

    if (paperId) {
      api<{ paper: { id: number; title: string }; questions: QuestionItem[] }>(
        `/api/analyzer/papers/${encodeURIComponent(paperId)}/battle`,
        { method: 'POST' }
      )
        .then((res) => {
          setPaperTitle(res.paper.title);
          setQuestions(res.questions);
          setBoss({
            id: 0,
            slug: 'paper-boss',
            name: 'Paper Guardian',
            emoji: '📄',
            difficulty: 'Medium',
            max_hp: 100,
            damage_per_hit: 25,
            reward_coins: 120,
            reward_xp: 180,
            badge_name: 'Research Challenger',
            accent_color: 'cyan',
            description: `Generated directly from "${res.paper.title}"`,
            sort_order: 99,
          });
          setBossHp(100);
          if (res.questions[0]) setTimeLeft(res.questions[0].timeLimitSec || 25);
        })
        .finally(() => setLoading(false));
      return;
    }

    const seenKey = `edunova_seen_${bossSlug || 'quiz'}`;
    const seenIds = sessionStorage.getItem(seenKey) || '';

    const qs = new URLSearchParams({ limit: String(limitParam) });
    if (worldSlug) qs.set('world', worldSlug);
    if (bossSlug) qs.set('boss', bossSlug);
    if (seenIds && mode === 'boss') qs.set('exclude', seenIds);
    if (board) qs.set('board', board);
    if (medium) qs.set('medium', medium);
    if (standard) qs.set('standard', standard);
    if (subject) qs.set('subject', subject);
    if (chapter) qs.set('chapter', chapter);

    const qUrl = `/api/game/quiz/questions?${qs.toString()}`;
    Promise.all([
      api<{ questions: QuestionItem[] }>(qUrl),
      mode === 'boss' ? api<{ bosses: BossItem[] }>('/api/game/bosses') : Promise.resolve(null),
      mode === 'quiz' && standard && subject
        ? api<{ chapters: ChapterCount[] }>(
            `/api/game/quiz/chapters?${new URLSearchParams({
              ...(board ? { board } : {}),
              ...(medium ? { medium } : {}),
              standard,
              subject,
            }).toString()}`
          )
        : Promise.resolve(null),
    ])
      .then(([qRes, bRes, chRes]) => {
        setQuestions(qRes.questions);
        if (mode === 'boss' && qRes.questions.length > 0) {
          const prev = seenIds ? seenIds.split(',').filter(Boolean) : [];
          const merged = [...new Set([...prev, ...qRes.questions.map((q) => String(q.id))])].slice(-30);
          sessionStorage.setItem(seenKey, merged.join(','));
        }
        if (qRes.questions[0]) setTimeLeft(qRes.questions[0].timeLimitSec || 20);
        if (bRes) {
          const found = bRes.bosses.find((b) => b.slug === bossSlug) || bRes.bosses[0] || null;
          setBoss(found);
          setBossHp(found?.max_hp ?? 100);
        }
        if (chRes) setChaptersList(chRes.chapters);
        else setChaptersList([]);
      })
      .finally(() => setLoading(false));
  }, [mode, bossSlug, paperId, worldSlug, board, medium, standard, subject, chapter, limitParam]);

  function switchChapter(nextChapter: string) {
    const next = new URLSearchParams(params);
    if (nextChapter === 'ALL') next.delete('chapter');
    else next.set('chapter', nextChapter);
    setIndex(0);
    setSelected(null);
    setScore(0);
    setCombo(1);
    setMaxCombo(1);
    setAnswers([]);
    setResult(null);
    navigate(`/play?${next.toString()}`, { replace: true });
  }

  const current = questions[index];

  // Countdown timer
  useEffect(() => {
    if (loading || !current || selected || result) return;
    if (timeLeft <= 0) {
      handleSelect(null);
      return;
    }
    const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, loading, current, selected, result]);

  function handleSelect(choice: 'A' | 'B' | 'C' | 'D' | null) {
    if (!current || selected) return;
    const picked = choice || ('X' as 'A');
    setSelected(picked);
    const isCorrect = choice === current.correctOption;

    setAnswers((prev) => [...prev, { questionId: current.id, selectedOption: choice || '' }]);
    if (isCorrect) {
      setScore((s) => s + 1);
      setCombo((c) => {
        const next = c + 1;
        setMaxCombo((m) => Math.max(m, next));
        return next;
      });
      if (mode === 'boss' && boss) {
        const dmg = boss.damage_per_hit;
        setBossHp((hp) => Math.max(0, hp - dmg));
        setLastHit({ target: 'boss', text: `⚔️ -${dmg} HP!` });
      }
    } else {
      setCombo(1);
      if (mode === 'boss') {
        setPlayerHp((hp) => Math.max(0, hp - BOSS_HIT_ON_WRONG));
        setLastHit({ target: 'player', text: `💥 -${BOSS_HIT_ON_WRONG} HP!` });
      }
    }
  }

  async function handleNext() {
    const battleEnded =
      index + 1 >= questions.length ||
      (mode === 'boss' && (bossHp <= 0 || playerHp <= 0));

    if (!battleEnded) {
      const nextIdx = index + 1;
      setIndex(nextIdx);
      setSelected(null);
      setLastHit(null);
      setTimeLeft(questions[nextIdx]?.timeLimitSec || 20);
      return;
    }

    if (paperId) {
      const victory = bossHp <= 0 && playerHp > 0;
      setResult({
        mode: 'boss',
        score,
        totalQuestions: questions.length,
        maxCombo,
        coinsEarned: score * 25 + (victory ? 120 : 0),
        xpEarned: score * 40 + (victory ? 180 : 0),
        victory,
        leveledUp: false,
        bossName: boss?.name || 'Paper Guardian',
        badgeEarned: victory ? 'Research Challenger' : null,
        bonusCoins: victory ? 120 : 0,
        bonusXp: victory ? 180 : 0,
      });
      return;
    }

    setSubmitting(true);
    try {
      const data = await api<{ result: QuizCompleteResult; user: UserProfile | null }>(
        '/api/game/quiz/complete',
        {
          method: 'POST',
          body: JSON.stringify({
            mode,
            bossSlug: boss?.slug ?? null,
            worldSlug,
            score,
            totalQuestions: questions.length,
            maxCombo,
            answers,
          }),
        }
      );
      setResult(data.result);
      if (data.user) setUserDirect(data.user);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <div className="py-20 text-center font-display text-xl">Loading Battle Arena...</div>;
  }

  if (result) {
    return (
      <div className="animate-fade-up mx-auto max-w-xl py-8">
        <div className="hud-panel p-8 text-center">
          <div className="animate-float mb-3 text-7xl">
            {result.victory ? (mode === 'boss' ? '🏆' : '🎉') : '💔'}
          </div>
          <h1 className="font-display text-3xl font-bold">
            {mode === 'boss'
              ? result.victory
                ? `${result.bossName} Defeated!`
                : playerHp <= 0
                  ? `Defeated by ${result.bossName}!`
                  : `${result.bossName} Survived!`
              : 'Quiz Complete!'}
          </h1>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            {result.leveledUp && (
              <span className="rounded-full bg-amber-300 px-4 py-1 text-xs font-extrabold text-slate-900">
                ⭐ LEVEL UP!
              </span>
            )}
            {result.badgeEarned && (
              <span className="rounded-full bg-purple-600 px-4 py-1 text-xs font-extrabold text-white shadow">
                🏅 Badge: {result.badgeEarned}
              </span>
            )}
          </div>

          <div className="my-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatTile label="Score" value={`${result.score}/${result.totalQuestions}`} />
            <StatTile label="Max Combo" value={`${result.maxCombo}x`} />
            <StatTile label="Coins" value={`+${result.coinsEarned}`} />
            <StatTile label="XP" value={`+${result.xpEarned}`} />
          </div>

          {mode === 'boss' && result.victory && result.bonusCoins > 0 && (
            <p className="mb-5 text-sm font-bold text-emerald-600 dark:text-emerald-300">
              Includes Boss Victory Bonus: +{result.bonusCoins} Coins & +{result.bonusXp} XP!
            </p>
          )}

          <div className="flex flex-wrap justify-center gap-3">
            <button onClick={() => navigate(0)} className="launch-btn px-7 py-2.5 text-sm">
              🔄 Fresh Rematch (New Qs)
            </button>
            {mode === 'quiz' ? (
              <Link
                to="/quiz"
                className="rounded-full border border-purple-300 bg-purple-50 px-6 py-2.5 font-display text-sm font-bold text-purple-700 hover:bg-purple-100 dark:border-purple-500/40 dark:bg-purple-500/15 dark:text-purple-300"
              >
                📚 Change Std / Subject
              </Link>
            ) : (
              <Link
                to="/bosses"
                className="rounded-full border border-purple-300 bg-purple-50 px-6 py-2.5 font-display text-sm font-bold text-purple-700 hover:bg-purple-100 dark:border-purple-500/40 dark:bg-purple-500/15 dark:text-purple-300"
              >
                👾 Choose Boss
              </Link>
            )}
            <Link
              to="/"
              className="rounded-full border border-sky-300 bg-white px-6 py-2.5 font-display text-sm font-bold text-sky-700 hover:bg-sky-50 dark:border-cyan-500/40 dark:bg-slate-800 dark:text-cyan-300"
            >
              ← Hub
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!current) {
    return (
      <div className="hud-panel mx-auto max-w-md p-8 text-center">
        <p className="font-display text-lg font-bold">No questions available yet.</p>
        <Link to="/" className="mt-4 inline-block text-sm font-bold text-sky-600 underline">
          Return to Hub
        </Link>
      </div>
    );
  }

  const isCorrect = selected === current.correctOption;
  const accuracy = answers.length > 0 ? Math.round((score / answers.length) * 100) : 100;

  return (
    <div className="animate-fade-up mx-auto max-w-4xl space-y-4 pb-10">
      {/* Top Arena Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={mode === 'boss' ? '/bosses' : '/'}
            className="rounded-full border border-sky-300 bg-white px-4 py-1.5 text-sm font-bold text-sky-700 hover:bg-sky-50 dark:border-cyan-500/40 dark:bg-slate-900 dark:text-cyan-300"
          >
            ← {mode === 'boss' ? 'Bosses' : 'Hub'}
          </Link>
          {mode === 'quiz' && (
            <Link
              to="/quiz"
              className="rounded-full border border-purple-300 bg-purple-50 px-3 py-1.5 text-xs font-bold text-purple-700 hover:bg-purple-100 dark:border-purple-500/40 dark:bg-purple-500/15 dark:text-purple-300"
            >
              📚 Change Board / Std / Book
            </Link>
          )}
          {mode === 'quiz' && chaptersList.length > 0 && (
            <select
              value={chapter || 'ALL'}
              onChange={(e) => switchChapter(e.target.value)}
              className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 outline-none dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-200"
            >
              <option value="ALL">All Chapters</option>
              {chaptersList.map((c) => (
                <option key={c.chapter} value={c.chapter}>
                  {c.chapter} ({c.count} Qs)
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
            Combo: {combo}x
          </span>
          <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-extrabold text-sky-800 dark:bg-cyan-500/20 dark:text-cyan-300">
            {index + 1} / {questions.length}
          </span>
          <span
            className={`rounded-full px-3 py-1 text-xs font-extrabold ${
              timeLeft <= 5
                ? 'bg-rose-500 text-white'
                : 'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            ⏱️ {timeLeft}s
          </span>
        </div>
      </div>

      {/* Dual-HP Player vs Boss Battle Stage */}
      {mode === 'boss' && boss && (
        <div className="hud-panel relative overflow-hidden p-4 sm:p-5">
          {paperTitle && (
            <div className="mb-2 text-center text-[11px] font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-300">
              📄 Research Paper Battle: {paperTitle}
            </div>
          )}

          <div className="grid items-center gap-4 sm:grid-cols-11">
            {/* PLAYER SIDE */}
            <div className="sm:col-span-5">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl border-2 border-emerald-400/60 bg-emerald-100 transition dark:bg-emerald-500/15 ${
                      lastHit?.target === 'player' ? 'scale-90 ring-4 ring-rose-500' : ''
                    }`}
                  >
                    <AvatarDisplay
                      value={user?.equippedAvatar || '/avatars/cool-gamer-boy.jpg'}
                      alt={user?.name || 'Hero'}
                      className="h-full w-full object-cover object-top"
                      emojiClassName="text-3xl"
                    />
                  </span>
                  <div>
                    <div className="font-display text-sm font-bold sm:text-base">
                      {user?.name || 'You (Hero)'}
                    </div>
                    <div className="text-[10px] font-bold uppercase text-emerald-600 dark:text-emerald-400">
                      Accuracy: {accuracy}%
                    </div>
                  </div>
                </div>
                <span className="font-mono text-xs font-bold">
                  {playerHp} / {PLAYER_MAX_HP} HP
                </span>
              </div>
              <div className="h-3.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-500 transition-all duration-500"
                  style={{ width: `${Math.max(0, (playerHp / PLAYER_MAX_HP) * 100)}%` }}
                />
              </div>
              {lastHit?.target === 'player' && (
                <div className="mt-1 text-right text-xs font-extrabold text-rose-500">
                  {lastHit.text} Boss Counter-Attack!
                </div>
              )}
            </div>

            {/* VS CENTER */}
            <div className="text-center font-display text-lg font-bold text-slate-400 sm:col-span-1">
              ⚔️
              <div className="text-[10px] tracking-widest">VS</div>
            </div>

            {/* BOSS SIDE */}
            <div className="sm:col-span-5">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold">
                  {bossHp} / {boss.max_hp} HP
                </span>
                <div className="flex items-center gap-2 text-right">
                  <div>
                    <div className="font-display text-sm font-bold uppercase text-rose-600 sm:text-base dark:text-rose-400">
                      {boss.name}
                    </div>
                    <div className="text-[10px] font-bold uppercase text-purple-600 dark:text-purple-300">
                      {boss.difficulty} • 🏅 {boss.badge_name || 'Boss Badge'}
                    </div>
                  </div>
                  <span
                    className={`animate-float flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-rose-400/60 bg-rose-100 text-3xl transition dark:bg-rose-500/15 ${
                      lastHit?.target === 'boss' ? 'scale-90 ring-4 ring-amber-400' : ''
                    }`}
                  >
                    {boss.emoji}
                  </span>
                </div>
              </div>
              <div className="h-3.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-rose-500 to-orange-400 transition-all duration-500"
                  style={{ width: `${Math.max(0, (bossHp / boss.max_hp) * 100)}%` }}
                />
              </div>
              {lastHit?.target === 'boss' && (
                <div className="mt-1 text-left text-xs font-extrabold text-emerald-500">
                  {lastHit.text} Critical Hit!
                </div>
              )}
            </div>
          </div>

          {/* Adaptive AI status pill */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-[11px] font-bold text-slate-500 dark:text-slate-400">
            <span className="rounded-full bg-purple-500/10 px-2.5 py-0.5 text-purple-700 dark:text-purple-300">
              {combo >= 3
                ? '🔥 Adaptive AI: Hot Streak! Keep attacking!'
                : playerHp <= 40
                  ? '⚠️ Low HP! Read carefully before answering!'
                  : '🤖 Smart Engine: No-repeat tiered questions active'}
            </span>
          </div>
        </div>
      )}

      {/* Question Card */}
      <div className="hud-panel p-6 sm:p-8">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {current.board && (
              <span className="rounded-full bg-blue-100 px-3 py-0.5 text-xs font-extrabold text-blue-700 dark:bg-cyan-500/20 dark:text-cyan-300">
                {current.board === 'ALL' ? board || 'CORE' : current.board}
              </span>
            )}
            <span className="rounded-full bg-teal-100 px-3 py-0.5 text-xs font-extrabold text-teal-800 dark:bg-teal-500/20 dark:text-teal-300">
              {current.medium === 'Gujarati' ? 'ગુજરાતી માધ્યમ' : 'English Medium'}
            </span>
            <span className="rounded-full bg-purple-100 px-3 py-0.5 text-xs font-extrabold text-purple-700 dark:bg-purple-500/20 dark:text-purple-300">
              {current.standard}
            </span>
            <span className="rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-extrabold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
              {current.subject}
            </span>
            {current.chapter && (
              <span className="rounded-full bg-amber-100 px-3 py-0.5 text-xs font-extrabold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                Ch: {current.chapter}
              </span>
            )}
          </div>
          <div className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-cyan-400">
            +{current.coinReward} Coins • +{current.xpReward} XP
          </div>
        </div>
        <h1 className="font-display text-xl font-bold leading-snug sm:text-3xl">
          {current.prompt}
        </h1>

        {/* 4-Color Cosmic Answer Cards */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {(['A', 'B', 'C', 'D'] as const).map((key) => {
            const isPicked = selected === key;
            const isAnswer = key === current.correctOption;
            let stateRing = '';
            if (selected) {
              if (isAnswer) stateRing = 'ring-4 ring-white scale-[1.01]';
              else if (isPicked) stateRing = 'opacity-70 ring-4 ring-slate-900';
              else stateRing = 'opacity-45';
            }

            return (
              <button
                key={key}
                disabled={Boolean(selected)}
                onClick={() => handleSelect(key)}
                className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-4 text-left font-bold text-white shadow-md transition ${
                  OPTION_STYLES[key]
                } ${stateRing}`}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-black/20 font-display text-lg">
                  {key}
                </span>
                <span className="text-sm sm:text-base">{current.options[key]}</span>
              </button>
            );
          })}
        </div>

        {/* AI Explanation & Next Button */}
        {selected && (
          <div
            className={`mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 ${
              isCorrect
                ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-200'
                : 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-200'
            }`}
          >
            <div>
              <div className="text-[10px] font-extrabold uppercase tracking-wider opacity-75">
                {isCorrect ? '⚔️ Critical Hit — AI Verified' : '🤖 AI Explanation'}
              </div>
              <p className="text-sm font-bold">{current.explanation}</p>
            </div>
            <button
              disabled={submitting}
              onClick={handleNext}
              className="launch-btn px-6 py-2 text-sm disabled:opacity-60"
            >
              {submitting
                ? 'Saving...'
                : index + 1 >= questions.length ||
                    (mode === 'boss' && (bossHp <= 0 || playerHp <= 0))
                  ? 'Finish Battle →'
                  : 'Next Question →'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-3 dark:border-cyan-500/30 dark:bg-slate-800/80">
      <div className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
        {label}
      </div>
      <div className="font-display text-xl font-bold">{value}</div>
    </div>
  );
}
