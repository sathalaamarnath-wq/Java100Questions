import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Circle,
  Clock,
  Eye,
  EyeOff,
  Search,
} from 'lucide-react';
import { CONCEPTS_META, CONCEPT_META_BY_ID, CONCEPT_QUESTIONS_BY_ID } from '../data';
import { useStudy } from '../context/StudyContext';
import { MAX_NOTES_LENGTH } from '../services/progressService';
import type { ConceptId, Difficulty, ProgressStatus } from '../types/interview';
import { CodeBlock } from './CodeBlock';
import { FormattedProse } from './FormattedProse';

interface ConceptsWorkspaceProps {
  selectedConceptId: ConceptId;
  initialMode?: 'list' | 'flashcard';
  focusQuestionId?: string | null;
  onSelectConcept: (id: ConceptId) => void;
  onOpenCoding: () => void;
}

type StatusFilter = 'all' | ProgressStatus | 'bookmarked';
type RangeWindow = 'all' | '1-20' | '21-40' | '41-60' | '61-80' | '81-100';

const RANGES: { id: RangeWindow; label: string; min: number; max: number }[] = [
  { id: '1-20', label: '1–20', min: 1, max: 20 },
  { id: '21-40', label: '21–40', min: 21, max: 40 },
  { id: '41-60', label: '41–60', min: 41, max: 60 },
  { id: '61-80', label: '61–80', min: 61, max: 80 },
  { id: '81-100', label: '81–100', min: 81, max: 100 },
  { id: 'all', label: 'All 100', min: 1, max: 100 },
];

export function ConceptsWorkspace({
  selectedConceptId,
  initialMode = 'list',
  focusQuestionId,
  onSelectConcept,
  onOpenCoding,
}: ConceptsWorkspaceProps) {
  const { progressMap, setStatus, toggleBookmark, saveNotes } = useStudy();

  const [studyMode, setStudyMode] = useState<'list' | 'flashcard'>(initialMode);
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | Difficulty>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [subtopicFilter, setSubtopicFilter] = useState<string>('All');
  const [rangeWindow, setRangeWindow] = useState<RangeWindow>('1-20');
  const [expandedId, setExpandedId] = useState<string | null>(focusQuestionId ?? null);

  // Flashcard state
  const [cardIndex, setCardIndex] = useState(0);
  const [answerRevealed, setAnswerRevealed] = useState(false);

  const conceptMeta = CONCEPT_META_BY_ID[selectedConceptId];
  const allQuestions = CONCEPT_QUESTIONS_BY_ID[selectedConceptId];

  useEffect(() => {
    setStudyMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    setSubtopicFilter('All');
    setSearchQuery('');
    setDifficultyFilter('All');
    setStatusFilter('all');
    setCardIndex(0);
    setAnswerRevealed(false);
    if (focusQuestionId) {
      setExpandedId(focusQuestionId);
      setRangeWindow('all');
    } else {
      setExpandedId(allQuestions[0]?.id ?? null);
      setRangeWindow('1-20');
    }
  }, [selectedConceptId, focusQuestionId, allQuestions]);

  const filteredQuestions = useMemo(() => {
    const qLower = searchQuery.trim().toLowerCase();
    return allQuestions.filter((item) => {
      if (difficultyFilter !== 'All' && item.difficulty !== difficultyFilter) return false;
      if (subtopicFilter !== 'All' && item.subtopic !== subtopicFilter) return false;

      const prog = progressMap[item.id];
      const itemStatus: ProgressStatus = prog?.status ?? 'unseen';
      if (statusFilter === 'bookmarked') {
        if (!prog?.bookmarked) return false;
      } else if (statusFilter !== 'all' && itemStatus !== statusFilter) {
        return false;
      }

      if (qLower) {
        const hay = `${item.number} ${item.question} ${item.answer} ${item.subtopic}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }, [allQuestions, difficultyFilter, subtopicFilter, statusFilter, searchQuery, progressMap]);

  const isFiltering =
    searchQuery.trim().length > 0 ||
    difficultyFilter !== 'All' ||
    statusFilter !== 'all' ||
    subtopicFilter !== 'All';

  const visibleListQuestions = useMemo(() => {
    if (isFiltering || rangeWindow === 'all') return filteredQuestions;
    const activeRange = RANGES.find((r) => r.id === rangeWindow);
    if (!activeRange) return filteredQuestions;
    return filteredQuestions.filter((q) => q.number >= activeRange.min && q.number <= activeRange.max);
  }, [filteredQuestions, isFiltering, rangeWindow]);

  const masteredInConcept = allQuestions.filter(
    (q) => progressMap[q.id]?.status === 'mastered'
  ).length;
  const reviewInConcept = allQuestions.filter(
    (q) => progressMap[q.id]?.status === 'review'
  ).length;

  const safeCardIndex = Math.min(cardIndex, Math.max(0, filteredQuestions.length - 1));
  const activeCard = filteredQuestions[safeCardIndex];

  // Keyboard shortcuts for Flashcard Drill mode
  useEffect(() => {
    if (studyMode !== 'flashcard' || !activeCard) return;

    const handleKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')
      ) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        setAnswerRevealed((v) => !v);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setAnswerRevealed(false);
        setCardIndex((prev) => Math.min(filteredQuestions.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setAnswerRevealed(false);
        setCardIndex((prev) => Math.max(0, prev - 1));
      } else if (e.key.toLowerCase() === 'm') {
        setStatus(activeCard.id, 'concept', activeCard.conceptId, 'mastered');
      } else if (e.key.toLowerCase() === 'r') {
        setStatus(activeCard.id, 'concept', activeCard.conceptId, 'review');
      } else if (e.key.toLowerCase() === 'b') {
        toggleBookmark(activeCard.id, 'concept', activeCard.conceptId);
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [studyMode, activeCard, filteredQuestions.length, setStatus, toggleBookmark]);

  const renderStatusLabel = (status: ProgressStatus) => {
    if (status === 'mastered') {
      return (
        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Mastered</span>
        </span>
      );
    }
    if (status === 'review') {
      return (
        <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400 font-medium">
          <Clock className="w-3.5 h-3.5" />
          <span>Needs Review</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-slate-400 dark:text-slate-500">
        <Circle className="w-3.5 h-3.5" />
        <span>Unseen</span>
      </span>
    );
  };

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Left Concept Rail */}
        <aside className="w-full lg:w-[272px] shrink-0 lg:sticky lg:top-24 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between px-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Java Backend Concepts
              </span>
              <span className="text-xs font-mono tabular-nums text-slate-400">8 × 100</span>
            </div>

            <nav className="space-y-1" aria-label="Concept tracks">
              {CONCEPTS_META.map((c) => {
                const isSelected = c.id === selectedConceptId;
                const countMastered = CONCEPT_QUESTIONS_BY_ID[c.id].filter(
                  (q) => progressMap[q.id]?.status === 'mastered'
                ).length;

                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onSelectConcept(c.id)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-left text-sm transition-colors ${
                      isSelected
                        ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 font-semibold'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <span className="truncate">
                      <span className="font-mono text-xs opacity-60 mr-2">{c.index}</span>
                      {c.shortTitle}
                    </span>
                    <span className="font-mono text-xs tabular-nums shrink-0 opacity-75">
                      {countMastered}/100
                    </span>
                  </button>
                );
              })}
            </nav>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={onOpenCoding}
                className="w-full px-3 py-2 rounded-lg text-left text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 flex items-center justify-between transition-colors"
              >
                <span>Coding Challenges</span>
                <span className="font-mono text-xs tabular-nums text-slate-500">100</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Main Concept Stage */}
        <main className="flex-1 min-w-0 space-y-6 w-full">
          {/* Concept Header & Study Mode Toggle */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                  Concept {conceptMeta.index} of 08 · 100 Interview Questions
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
                  {conceptMeta.title}
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-3xl">
                  {conceptMeta.summary}
                </p>
              </div>

              {/* Functional Mode Switch (Segmented Control) */}
              <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-lg self-start shrink-0">
                <button
                  type="button"
                  onClick={() => setStudyMode('list')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    studyMode === 'list'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  List &amp; Reader
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStudyMode('flashcard');
                    setCardIndex(0);
                    setAnswerRevealed(false);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    studyMode === 'flashcard'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  Flashcard Drill
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                <span>
                  <strong className="font-semibold text-slate-900 dark:text-slate-100 font-mono">
                    {masteredInConcept}
                  </strong>{' '}
                  of 100 mastered
                  {reviewInConcept > 0 ? ` · ${reviewInConcept} needs review` : ''}
                </span>
                <span className="font-mono">{masteredInConcept}%</span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-600 dark:bg-emerald-500 rounded-full transition-all duration-200"
                  style={{ width: `${masteredInConcept}%` }}
                />
              </div>
            </div>

            {/* Filters */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col xl:flex-row gap-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCardIndex(0);
                  }}
                  placeholder={`Search all 100 ${conceptMeta.shortTitle} questions...`}
                  className="w-full pl-9 pr-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                  {(['All', 'Junior', 'Mid-Level', 'Senior'] as const).map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => {
                        setDifficultyFilter(level);
                        setCardIndex(0);
                      }}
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
                  aria-label="Filter by subtopic"
                  value={subtopicFilter}
                  onChange={(e) => {
                    setSubtopicFilter(e.target.value);
                    setCardIndex(0);
                  }}
                  className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="All">All Subtopics</option>
                  {conceptMeta.subtopics.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter by status"
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value as StatusFilter);
                    setCardIndex(0);
                  }}
                  className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="all">All Status</option>
                  <option value="unseen">Unseen</option>
                  <option value="review">Needs Review</option>
                  <option value="mastered">Mastered</option>
                  <option value="bookmarked">Bookmarked</option>
                </select>
              </div>
            </div>
          </div>

          {/* Empty Filter Result State */}
          {filteredQuestions.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-3">
              <p className="text-base font-medium text-slate-900 dark:text-slate-100">
                No questions match the current filters
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Try clearing your search query or switching difficulty, subtopic, or status filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setDifficultyFilter('All');
                  setSubtopicFilter('All');
                  setStatusFilter('all');
                }}
                className="px-4 py-2 text-sm font-medium text-blue-700 dark:text-blue-400 hover:underline"
              >
                Reset filters
              </button>
            </div>
          ) : studyMode === 'flashcard' && activeCard ? (
            /* Flashcard Drill Mode */
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                    Card {safeCardIndex + 1} of {filteredQuestions.length}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">Q{String(activeCard.number).padStart(3, '0')}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeCard.subtopic}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeCard.difficulty}</span>
                </div>

                <div className="flex items-center gap-3 text-xs">
                  {renderStatusLabel(progressMap[activeCard.id]?.status ?? 'unseen')}
                  <button
                    type="button"
                    onClick={() => toggleBookmark(activeCard.id, 'concept', activeCard.conceptId)}
                    aria-label="Toggle bookmark"
                    className={`p-1.5 rounded-lg transition-colors ${
                      progressMap[activeCard.id]?.bookmarked
                        ? 'text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60'
                        : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                    }`}
                  >
                    <Bookmark
                      className="w-4 h-4"
                      fill={progressMap[activeCard.id]?.bookmarked ? 'currentColor' : 'none'}
                    />
                  </button>
                </div>
              </div>

              <div className="py-4 space-y-6">
                <h2 className="font-display text-xl sm:text-2xl font-semibold text-slate-900 dark:text-slate-50 leading-snug">
                  <FormattedProse text={activeCard.question} />
                </h2>

                {!answerRevealed ? (
                  <div className="py-10 flex flex-col items-center justify-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/70 dark:bg-slate-950/50 space-y-3">
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Formulate your explanation aloud before revealing the reference answer.
                    </p>
                    <button
                      type="button"
                      onClick={() => setAnswerRevealed(true)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                      <span>Reveal Answer</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-5 pt-2">
                    <div className="text-[15px] leading-7 text-slate-700 dark:text-slate-300">
                      <FormattedProse text={activeCard.answer} />
                    </div>

                    {activeCard.codeSnippet && <CodeBlock code={activeCard.codeSnippet} />}

                    <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        Interviewer Follow-Up Note
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        <FormattedProse text={activeCard.interviewTip} />
                      </p>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setAnswerRevealed(false)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
                      >
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Hide Answer</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-5 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safeCardIndex === 0}
                    onClick={() => {
                      setCardIndex((i) => Math.max(0, i - 1));
                      setAnswerRevealed(false);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    disabled={safeCardIndex >= filteredQuestions.length - 1}
                    onClick={() => {
                      setCardIndex((i) => Math.min(filteredQuestions.length - 1, i + 1));
                      setAnswerRevealed(false);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setStatus(activeCard.id, 'concept', activeCard.conceptId, 'review');
                      if (safeCardIndex < filteredQuestions.length - 1) {
                        setCardIndex((i) => i + 1);
                        setAnswerRevealed(false);
                      }
                    }}
                    className="px-4 py-2 text-sm font-medium rounded-lg border border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/50 transition-colors whitespace-nowrap shrink-0"
                  >
                    Needs Review
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStatus(activeCard.id, 'concept', activeCard.conceptId, 'mastered');
                      if (safeCardIndex < filteredQuestions.length - 1) {
                        setCardIndex((i) => i + 1);
                        setAnswerRevealed(false);
                      }
                    }}
                    className="px-4 py-2 text-sm font-medium rounded-lg bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    Mark Mastered
                  </button>
                </div>
              </div>

              <div className="text-xs text-slate-400 dark:text-slate-500 flex flex-wrap gap-x-4 gap-y-1">
                <span>Shortcuts: Space reveal</span>
                <span>← / → navigate</span>
                <span>M mastered</span>
                <span>R review</span>
                <span>B bookmark</span>
              </div>
            </section>
          ) : (
            /* List & Reader Mode */
            <div className="space-y-4">
              {/* Range Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  Showing {visibleListQuestions.length} of {filteredQuestions.length} matching questions
                </div>

                {!isFiltering && (
                  <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg overflow-x-auto">
                    {RANGES.map((r) => (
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

              {/* Hairline Editorial List */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800">
                {visibleListQuestions.map((item, idx) => {
                  const isExpanded = expandedId === item.id;
                  const prog = progressMap[item.id];
                  const status: ProgressStatus = prog?.status ?? 'unseen';
                  const bookmarked = Boolean(prog?.bookmarked);
                  const notesVal = prog?.notes ?? '';

                  return (
                    <div key={item.id} className="transition-colors">
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : item.id)}
                        className="w-full px-5 sm:px-6 py-4 text-left flex items-start justify-between gap-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <div className="flex items-start gap-4 min-w-0">
                          <span className="font-mono text-xs tabular-nums text-slate-400 dark:text-slate-500 pt-1 shrink-0 w-7">
                            {String(item.number).padStart(3, '0')}
                          </span>
                          <div className="space-y-1.5 min-w-0">
                            <h3 className="text-[15px] font-medium text-slate-900 dark:text-slate-100 leading-snug">
                              <FormattedProse text={item.question} />
                            </h3>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                              <span>{item.subtopic}</span>
                              <span aria-hidden="true">·</span>
                              <span>{item.difficulty}</span>
                              <span aria-hidden="true">·</span>
                              {renderStatusLabel(status)}
                              {bookmarked && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="text-blue-700 dark:text-blue-400 font-medium">
                                    Bookmarked
                                  </span>
                                </>
                              )}
                              {notesVal.trim().length > 0 && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>Has notes</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        <span className="text-slate-400 dark:text-slate-500 pt-1 shrink-0">
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </span>
                      </button>

                      {isExpanded && (
                        <div className="px-5 sm:px-6 pb-6 pt-2 pl-5 sm:pl-[68px] space-y-5 bg-slate-50/40 dark:bg-slate-950/30">
                          <div className="text-[15px] leading-7 text-slate-700 dark:text-slate-300 max-w-3xl">
                            <FormattedProse text={item.answer} />
                          </div>

                          {item.codeSnippet && (
                            <div className="max-w-3xl">
                              <CodeBlock code={item.codeSnippet} />
                            </div>
                          )}

                          <div className="max-w-3xl p-4 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                            <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                              Interview Follow-Up Note
                            </div>
                            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                              <FormattedProse text={item.interviewTip} />
                            </p>
                          </div>

                          {/* Personal Study Notes */}
                          <div className="max-w-3xl space-y-1.5">
                            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                              <label htmlFor={`note-${item.id}`} className="font-medium">
                                Personal Study Notes
                              </label>
                              <span className="font-mono tabular-nums">
                                {notesVal.length} / {MAX_NOTES_LENGTH}
                              </span>
                            </div>
                            <textarea
                              id={`note-${item.id}`}
                              rows={2}
                              maxLength={MAX_NOTES_LENGTH}
                              value={notesVal}
                              onChange={(e) =>
                                saveNotes(item.id, 'concept', item.conceptId, e.target.value)
                              }
                              placeholder="Add your own examples, follow-up points, or real project stories..."
                              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                            />
                          </div>

                          {/* Action Controls */}
                          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setStatus(
                                    item.id,
                                    'concept',
                                    item.conceptId,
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
                                <span>{status === 'mastered' ? 'Mastered' : 'Mark Mastered'}</span>
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  setStatus(
                                    item.id,
                                    'concept',
                                    item.conceptId,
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
                                onClick={() =>
                                  toggleBookmark(item.id, 'concept', item.conceptId)
                                }
                                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                                  bookmarked
                                    ? 'border-blue-600 text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60'
                                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                                }`}
                              >
                                <Bookmark
                                  className="w-3.5 h-3.5"
                                  fill={bookmarked ? 'currentColor' : 'none'}
                                />
                                <span>{bookmarked ? 'Bookmarked' : 'Bookmark'}</span>
                              </button>
                            </div>

                            {idx < visibleListQuestions.length - 1 && (
                              <button
                                type="button"
                                onClick={() => setExpandedId(visibleListQuestions[idx + 1].id)}
                                className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
                              >
                                Next Question →
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
