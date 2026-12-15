import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock,
  Eye,
  EyeOff,
  Lightbulb,
  RotateCcw,
  Search,
} from 'lucide-react';
import { ALL_CODING_QUESTIONS, CODING_CATEGORIES } from '../data';
import { useStudy } from '../context/StudyContext';
import { MAX_NOTES_LENGTH, MAX_USER_CODE_LENGTH } from '../services/progressService';
import type { CodingCategory, CodingDifficulty, ProgressStatus } from '../types/interview';
import { CodeBlock } from './CodeBlock';
import { FormattedProse } from './FormattedProse';

interface CodingWorkspaceProps {
  initialCategory?: CodingCategory | 'All';
  focusCodingId?: string | null;
  onClearFocus?: () => void;
}

type CodingStatusFilter = 'all' | ProgressStatus | 'bookmarked';
type CodingRange = '1-25' | '26-50' | '51-75' | '76-100' | 'all';

const CODING_RANGES: { id: CodingRange; label: string; min: number; max: number }[] = [
  { id: '1-25', label: '1–25', min: 1, max: 25 },
  { id: '26-50', label: '26–50', min: 26, max: 50 },
  { id: '51-75', label: '51–75', min: 51, max: 75 },
  { id: '76-100', label: '76–100', min: 76, max: 100 },
  { id: 'all', label: 'All 100', min: 1, max: 100 },
];

export function CodingWorkspace({
  initialCategory = 'All',
  focusCodingId,
  onClearFocus,
}: CodingWorkspaceProps) {
  const { progressMap, setStatus, toggleBookmark, saveNotes, saveUserCode } = useStudy();

  const [selectedId, setSelectedId] = useState<string | null>(focusCodingId ?? null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CodingCategory | 'All'>(initialCategory);
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | CodingDifficulty>('All');
  const [statusFilter, setStatusFilter] = useState<CodingStatusFilter>('all');
  const [rangeWindow, setRangeWindow] = useState<CodingRange>('1-25');

  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  useEffect(() => {
    setCategoryFilter(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    if (focusCodingId) {
      setSelectedId(focusCodingId);
      setShowHint(false);
      setShowSolution(false);
    }
  }, [focusCodingId]);

  const solvedCount = useMemo(
    () => ALL_CODING_QUESTIONS.filter((q) => progressMap[q.id]?.status === 'mastered').length,
    [progressMap]
  );
  const reviewCount = useMemo(
    () => ALL_CODING_QUESTIONS.filter((q) => progressMap[q.id]?.status === 'review').length,
    [progressMap]
  );

  const filteredProblems = useMemo(() => {
    const qLower = searchQuery.trim().toLowerCase();
    return ALL_CODING_QUESTIONS.filter((item) => {
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (difficultyFilter !== 'All' && item.difficulty !== difficultyFilter) return false;

      const prog = progressMap[item.id];
      const itemStatus: ProgressStatus = prog?.status ?? 'unseen';
      if (statusFilter === 'bookmarked') {
        if (!prog?.bookmarked) return false;
      } else if (statusFilter !== 'all' && itemStatus !== statusFilter) {
        return false;
      }

      if (qLower) {
        const hay = `${item.number} ${item.title} ${item.category} ${item.prompt}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }, [searchQuery, categoryFilter, difficultyFilter, statusFilter, progressMap]);

  const isFiltering =
    searchQuery.trim().length > 0 ||
    categoryFilter !== 'All' ||
    difficultyFilter !== 'All' ||
    statusFilter !== 'all';

  const visibleProblems = useMemo(() => {
    if (isFiltering || rangeWindow === 'all') return filteredProblems;
    const activeRange = CODING_RANGES.find((r) => r.id === rangeWindow);
    if (!activeRange) return filteredProblems;
    return filteredProblems.filter((p) => p.number >= activeRange.min && p.number <= activeRange.max);
  }, [filteredProblems, isFiltering, rangeWindow]);

  const activeProblem = useMemo(
    () => (selectedId ? ALL_CODING_QUESTIONS.find((q) => q.id === selectedId) ?? null : null),
    [selectedId]
  );

  const activeIndexInAll = useMemo(
    () => (activeProblem ? ALL_CODING_QUESTIONS.findIndex((q) => q.id === activeProblem.id) : -1),
    [activeProblem]
  );

  const openProblem = (id: string) => {
    setSelectedId(id);
    setShowHint(false);
    setShowSolution(false);
  };

  const closeProblem = () => {
    setSelectedId(null);
    setShowHint(false);
    setShowSolution(false);
    onClearFocus?.();
  };

  const renderStatus = (status: ProgressStatus) => {
    if (status === 'mastered') {
      return (
        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Solved</span>
        </span>
      );
    }
    if (status === 'review') {
      return (
        <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400 font-medium">
          <Clock className="w-3.5 h-3.5" />
          <span>Review</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-slate-400 dark:text-slate-500">
        <Circle className="w-3.5 h-3.5" />
        <span>Unsolved</span>
      </span>
    );
  };

  const getDifficultyColor = (diff: CodingDifficulty) => {
    if (diff === 'Easy') return 'text-emerald-700 dark:text-emerald-400';
    if (diff === 'Medium') return 'text-amber-700 dark:text-amber-400';
    return 'text-rose-700 dark:text-rose-400';
  };

  // Two-pane Coding Studio view
  if (activeProblem) {
    const prog = progressMap[activeProblem.id];
    const status: ProgressStatus = prog?.status ?? 'unseen';
    const bookmarked = Boolean(prog?.bookmarked);
    const notesVal = prog?.notes ?? '';
    const codeVal =
      prog?.userCode && prog.userCode.length > 0 ? prog.userCode : activeProblem.starterCode;

    const handleCodeKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const el = e.currentTarget;
        const start = el.selectionStart;
        const end = el.selectionEnd;
        const nextVal = `${codeVal.slice(0, start)}  ${codeVal.slice(end)}`;
        if (nextVal.length <= MAX_USER_CODE_LENGTH) {
          saveUserCode(activeProblem.id, nextVal);
          requestAnimationFrame(() => {
            el.selectionStart = el.selectionEnd = start + 2;
          });
        }
      }
    };

    return (
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 space-y-6">
        {/* Studio Top Control Bar */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={closeProblem}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>All 100 Problems</span>
            </button>
            <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
              /
            </span>
            <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
              #{String(activeProblem.number).padStart(3, '0')}
            </span>
            <h1 className="font-display text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-50 truncate">
              {activeProblem.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden mr-1">
              <button
                type="button"
                disabled={activeIndexInAll <= 0}
                onClick={() => openProblem(ALL_CODING_QUESTIONS[activeIndexInAll - 1].id)}
                aria-label="Previous coding problem"
                className="px-2.5 py-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={activeIndexInAll >= ALL_CODING_QUESTIONS.length - 1}
                onClick={() => openProblem(ALL_CODING_QUESTIONS[activeIndexInAll + 1].id)}
                aria-label="Next coding problem"
                className="px-2.5 py-1.5 border-l border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                setStatus(
                  activeProblem.id,
                  'coding',
                  'coding',
                  status === 'mastered' ? 'unseen' : 'mastered'
                )
              }
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                status === 'mastered'
                  ? 'bg-emerald-700 border-emerald-700 text-white'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{status === 'mastered' ? 'Solved' : 'Mark Solved'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setStatus(
                  activeProblem.id,
                  'coding',
                  'coding',
                  status === 'review' ? 'unseen' : 'review'
                )
              }
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                status === 'review'
                  ? 'bg-amber-600 border-amber-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Needs Review</span>
            </button>

            <button
              type="button"
              onClick={() => toggleBookmark(activeProblem.id, 'coding', 'coding')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                bookmarked
                  ? 'border-blue-600 text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" fill={bookmarked ? 'currentColor' : 'none'} />
              <span>{bookmarked ? 'Bookmarked' : 'Bookmark'}</span>
            </button>
          </div>
        </div>

        {/* Two-Pane Studio Body */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Pane: Problem Statement, Examples, Hint & Reference Solution */}
          <div className="lg:col-span-6 space-y-5">
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>{activeProblem.category}</span>
                <span aria-hidden="true">·</span>
                <span className={`font-medium ${getDifficultyColor(activeProblem.difficulty)}`}>
                  {activeProblem.difficulty}
                </span>
                <span aria-hidden="true">·</span>
                {renderStatus(status)}
              </div>

              <div className="text-[15px] leading-7 text-slate-700 dark:text-slate-300">
                <FormattedProse text={activeProblem.prompt} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Example Input
                  </div>
                  <pre className="font-mono text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-words">
                    {activeProblem.exampleInput}
                  </pre>
                </div>
                <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Example Output
                  </div>
                  <pre className="font-mono text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-words">
                    {activeProblem.exampleOutput}
                  </pre>
                </div>
              </div>

              <div className="space-y-1 pt-1">
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Constraints
                </div>
                <p className="text-xs font-mono text-slate-600 dark:text-slate-400 leading-relaxed">
                  {activeProblem.constraints}
                </p>
              </div>

              {/* Hint & Solution Reveal Controls */}
              <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowHint((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  <span>{showHint ? 'Hide Hint' : 'Show Interview Hint'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowSolution((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white transition-colors whitespace-nowrap shrink-0"
                >
                  {showSolution ? (
                    <EyeOff className="w-3.5 h-3.5" />
                  ) : (
                    <Eye className="w-3.5 h-3.5" />
                  )}
                  <span>{showSolution ? 'Hide Java Solution' : 'Reveal Optimal Java Solution'}</span>
                </button>
              </div>

              {showHint && (
                <div className="p-4 rounded-lg bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/60 space-y-1">
                  <div className="text-xs font-semibold text-amber-900 dark:text-amber-300">
                    Interview Approach Hint
                  </div>
                  <p className="text-sm text-amber-950/85 dark:text-amber-200/90 leading-relaxed">
                    <FormattedProse text={activeProblem.hint} />
                  </p>
                </div>
              )}

              {showSolution && (
                <div className="space-y-3 pt-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      Optimal Reference Solution
                    </span>
                    <span className="font-mono tabular-nums">
                      Time {activeProblem.timeComplexity} · Space {activeProblem.spaceComplexity}
                    </span>
                  </div>
                  <CodeBlock code={activeProblem.solutionCode} label="Solution.java" />
                </div>
              )}
            </section>
          </div>

          {/* Right Pane: Interactive Java 21 Scratchpad + Personal Notes */}
          <div className="lg:col-span-6 space-y-5">
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    Java 21 Scratchpad
                  </span>
                  <span className="text-slate-400" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {codeVal.length} / {MAX_USER_CODE_LENGTH}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => saveUserCode(activeProblem.id, activeProblem.starterCode)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Template</span>
                </button>
              </div>

              <textarea
                aria-label="Java scratchpad editor"
                spellCheck={false}
                maxLength={MAX_USER_CODE_LENGTH}
                rows={16}
                value={codeVal}
                onKeyDown={handleCodeKeyDown}
                onChange={(e) => saveUserCode(activeProblem.id, e.target.value)}
                className="w-full p-5 font-mono text-[13px] leading-6 bg-slate-950 text-slate-100 focus:outline-none resize-y"
              />

              <div className="px-5 py-2.5 border-t border-slate-800 bg-slate-900 text-xs text-slate-400 flex items-center justify-between">
                <span>Tab inserts 2 spaces · Draft auto-saves as you type</span>
                <span className="font-mono">
                  Target: {activeProblem.timeComplexity} / {activeProblem.spaceComplexity}
                </span>
              </div>
            </section>

            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <label
                  htmlFor={`coding-notes-${activeProblem.id}`}
                  className="font-semibold text-slate-900 dark:text-slate-100"
                >
                  Personal Approach Notes &amp; Edge Cases
                </label>
                <span className="font-mono tabular-nums">
                  {notesVal.length} / {MAX_NOTES_LENGTH}
                </span>
              </div>
              <textarea
                id={`coding-notes-${activeProblem.id}`}
                rows={4}
                maxLength={MAX_NOTES_LENGTH}
                value={notesVal}
                onChange={(e) =>
                  saveNotes(activeProblem.id, 'coding', 'coding', e.target.value)
                }
                placeholder="Write down invariants, edge cases (null, empty, overflow, concurrency contention), or trade-offs to mention during interviews..."
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </section>
          </div>
        </div>
      </div>
    );
  }

  // Catalog view for all 100 coding challenges
  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 space-y-6">
      {/* Header + Progress + Filter Bar */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              Coding 100 · DSA, Streams, Concurrency &amp; Backend Design
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              100 Java Backend Coding Challenges
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
              Practice algorithmic patterns, Java 21 Stream pipelines, thread-safe synchronization primitives, and backend systems components in an interactive scratchpad.
            </p>
          </div>

          <div className="text-left sm:text-right shrink-0">
            <div className="text-2xl font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-50">
              {solvedCount}{' '}
              <span className="text-sm font-normal text-slate-500 dark:text-slate-400">
                / 100 solved
              </span>
            </div>
            {reviewCount > 0 && (
              <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {reviewCount} marked for review
              </div>
            )}
          </div>
        </div>

        <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-600 dark:bg-emerald-500 rounded-full transition-all duration-200"
            style={{ width: `${solvedCount}%` }}
          />
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col xl:flex-row gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search all 100 Java coding challenges by title, number, or topic..."
              className="w-full pl-9 pr-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {(['All', 'Easy', 'Medium', 'Hard'] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setDifficultyFilter(level)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    difficultyFilter === level
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>

            <select
              aria-label="Filter by coding category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as CodingCategory | 'All')}
              className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="All">All 9 Categories</option>
              {CODING_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by coding status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as CodingStatusFilter)}
              className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="all">All Status</option>
              <option value="unseen">Unsolved</option>
              <option value="review">Needs Review</option>
              <option value="mastered">Solved</option>
              <option value="bookmarked">Bookmarked</option>
            </select>
          </div>
        </div>
      </section>

      {/* Range Pagination Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          Showing {visibleProblems.length} of {filteredProblems.length} matching challenges
        </div>

        {!isFiltering && (
          <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg overflow-x-auto">
            {CODING_RANGES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRangeWindow(r.id)}
                className={`px-2.5 py-1 text-xs font-mono tabular-nums rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  rangeWindow === r.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-medium shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Problem Catalog List */}
      {visibleProblems.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-3">
          <p className="text-base font-medium text-slate-900 dark:text-slate-100">
            No coding challenges match the current filters
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Clear your search query or reset category, difficulty, and status filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setCategoryFilter('All');
              setDifficultyFilter('All');
              setStatusFilter('all');
            }}
            className="px-4 py-2 text-sm font-medium text-blue-700 dark:text-blue-400 hover:underline"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="hidden md:grid md:grid-cols-12 gap-4 px-6 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 text-xs font-medium text-slate-500 dark:text-slate-400">
            <div className="col-span-6">Challenge</div>
            <div className="col-span-2">Difficulty</div>
            <div className="col-span-2">Complexity</div>
            <div className="col-span-2 text-right">Status</div>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {visibleProblems.map((problem) => {
              const prog = progressMap[problem.id];
              const status: ProgressStatus = prog?.status ?? 'unseen';
              const bookmarked = Boolean(prog?.bookmarked);

              return (
                <button
                  key={problem.id}
                  type="button"
                  onClick={() => openProblem(problem.id)}
                  className="w-full text-left px-5 sm:px-6 py-4 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 items-center hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="md:col-span-6 flex items-start gap-3.5 min-w-0">
                    <span className="font-mono text-xs tabular-nums text-slate-400 dark:text-slate-500 pt-0.5 shrink-0 w-7">
                      {String(problem.number).padStart(3, '0')}
                    </span>
                    <div className="min-w-0 space-y-0.5">
                      <div className="text-[15px] font-medium text-slate-900 dark:text-slate-100 truncate">
                        {problem.title}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>{problem.category}</span>
                        {bookmarked && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-blue-700 dark:text-blue-400 font-medium">
                              Bookmarked
                            </span>
                          </>
                        )}
                        {prog?.userCode && prog.userCode !== problem.starterCode && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>Draft saved</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="md:col-span-2 pl-10 md:pl-0 text-xs font-medium">
                    <span className={getDifficultyColor(problem.difficulty)}>
                      {problem.difficulty}
                    </span>
                  </div>

                  <div className="md:col-span-2 pl-10 md:pl-0 font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {problem.timeComplexity} · {problem.spaceComplexity}
                  </div>

                  <div className="md:col-span-2 pl-10 md:pl-0 flex md:justify-end text-xs">
                    {renderStatus(status)}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
