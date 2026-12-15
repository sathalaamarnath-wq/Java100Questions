import { useState } from 'react';
import { ArrowRight, Code2, Layers, Moon, SlidersHorizontal, Sun } from 'lucide-react';
import {
  ALL_CODING_QUESTIONS,
  ALL_CONCEPT_QUESTIONS,
  CODING_CATEGORIES,
  CONCEPTS_META,
  CONCEPT_QUESTIONS_BY_ID,
  TOTAL_QUESTIONS_COUNT,
} from '../data';
import { useStudy } from '../context/StudyContext';
import type { CodingCategory, ConceptId } from '../types/interview';

interface OverviewPageProps {
  onOpenConcept: (conceptId: ConceptId, startFlashcards?: boolean) => void;
  onOpenCoding: (category?: CodingCategory | 'All') => void;
  onOpenBookmarks: () => void;
  onOpenPreferences: () => void;
}

const HERO_IMAGE_PATH = '/src/assets/images/hero_jvm_architecture_1797348104813.jpg';

export function OverviewPage({
  onOpenConcept,
  onOpenCoding,
  onOpenBookmarks,
  onOpenPreferences,
}: OverviewPageProps) {
  const { progressMap, profile, theme, toggleTheme } = useStudy();
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const conceptMastered = ALL_CONCEPT_QUESTIONS.filter(
    (q) => progressMap[q.id]?.status === 'mastered'
  ).length;
  const codingSolved = ALL_CODING_QUESTIONS.filter(
    (q) => progressMap[q.id]?.status === 'mastered'
  ).length;
  const totalMastered = conceptMastered + codingSolved;

  const bookmarkedCount = Object.values(progressMap).filter((p) => p.bookmarked).length;
  const reviewCount = Object.values(progressMap).filter((p) => p.status === 'review').length;

  const overallPercent = Math.round((totalMastered / TOTAL_QUESTIONS_COUNT) * 100);

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 space-y-12">
      {/* 2-Column Balanced Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 lg:p-10 space-y-8">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
              <div className="flex flex-wrap items-center gap-2">
                <span>8 Backend Concepts</span>
                <span aria-hidden="true">·</span>
                <span>100 Questions Each</span>
                <span aria-hidden="true">·</span>
                <span>100 Java Coding Challenges</span>
              </div>
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
              >
                {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
              </button>
            </div>

            <h1
              className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-tight leading-[1.12] text-slate-900 dark:text-slate-50 max-w-2xl"
              style={{ textWrap: 'balance' }}
            >
              Structured Java backend interview mastery, concept by concept.
            </h1>

            <p className="text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
              Prepare systematically across JVM internals, Collections, Concurrency, Streams, Spring Boot, JPA &amp; SQL, Microservices, System Design, and 100 hands-on Java coding challenges with optimal solutions, complexity analysis, and cloud-synced study notes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onOpenConcept('core-java', false)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>Start Concept Track</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onOpenCoding('All')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-200 bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Code2 className="w-4 h-4" />
              <span>Practice Coding 100</span>
            </button>
            <button
              type="button"
              onClick={onOpenPreferences}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>{profile.targetRole}</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 overflow-hidden min-h-[260px]">
          {!heroImgFailed ? (
            <img
              src={HERO_IMAGE_PATH}
              alt="Isometric architectural illustration of JVM layers and distributed Java backend microservices"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full lg:h-full object-cover"
            />
          ) : (
            <div className="w-full h-full min-h-[260px] flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-900 dark:to-slate-800">
              <Layers className="w-10 h-10 text-blue-700 dark:text-blue-400 mb-3" />
              <p className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                Java Backend Architecture
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                900 Curated Interview Questions
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Full-Width 4-Column Progress Summary Strip */}
      <section aria-label="Study readiness metrics">
        <div className="grid grid-cols-2 lg:grid-cols-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
          <div className="p-5 sm:p-6 space-y-1.5">
            <div className="text-xs text-slate-500 dark:text-slate-400">Overall Readiness</div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-50">
                {totalMastered}
              </span>
              <span className="text-sm font-mono tabular-nums text-slate-500 dark:text-slate-400">
                / {TOTAL_QUESTIONS_COUNT} ({overallPercent}%)
              </span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-700 dark:bg-blue-500 rounded-full transition-all duration-200"
                style={{ width: `${overallPercent}%` }}
              />
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-1.5">
            <div className="text-xs text-slate-500 dark:text-slate-400">Concept Bank</div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-50">
                {conceptMastered}
              </span>
              <span className="text-sm font-mono tabular-nums text-slate-500 dark:text-slate-400">
                / 800 mastered
              </span>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              8 core backend concepts
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-1.5">
            <div className="text-xs text-slate-500 dark:text-slate-400">Coding 100</div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-50">
                {codingSolved}
              </span>
              <span className="text-sm font-mono tabular-nums text-slate-500 dark:text-slate-400">
                / 100 solved
              </span>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              DSA, Streams, Concurrency &amp; Design
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenBookmarks}
            className="p-5 sm:p-6 space-y-1.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors rounded-b-xl lg:rounded-bl-none lg:rounded-r-xl"
          >
            <div className="text-xs text-slate-500 dark:text-slate-400">Revision Queue</div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-50">
                {reviewCount + bookmarkedCount}
              </span>
              <span className="text-sm text-slate-500 dark:text-slate-400">items saved</span>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {reviewCount} needs review · {bookmarkedCount} bookmarked
            </div>
          </button>
        </div>
      </section>

      {/* 8 Concept Curriculum Grid */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              Concept-Wise Curriculum
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Every backend concept contains 100 deeply researched interview questions with internals, code snippets, and follow-up guidance.
            </p>
          </div>
          <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            800 concept questions total
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {CONCEPTS_META.map((concept) => {
            const questions = CONCEPT_QUESTIONS_BY_ID[concept.id];
            const mastered = questions.filter((q) => progressMap[q.id]?.status === 'mastered').length;
            const inReview = questions.filter((q) => progressMap[q.id]?.status === 'review').length;
            const pct = Math.round((mastered / questions.length) * 100);

            return (
              <article
                key={concept.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-5 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50 leading-snug">
                      {concept.index}. {concept.title}
                    </h3>
                    <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap shrink-0 pt-1">
                      {mastered} / {questions.length}
                    </span>
                  </div>

                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {concept.summary}
                  </p>

                  <div className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {concept.subtopics.join(' · ')}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 dark:bg-emerald-500 rounded-full transition-all duration-200"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      <span>{pct}% mastered</span>
                      {inReview > 0 && <span>{inReview} needs review</span>}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => onOpenConcept(concept.id, false)}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Study 100 Questions</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenConcept(concept.id, true)}
                      className="text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
                    >
                      Flashcard Drill
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 100 Java Backend Coding Challenges Breakdown */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              100 Java Backend Coding Challenges
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Curated algorithmic, Java Stream API, multithreading, and backend systems design problems—each with an interactive Java scratchpad, hints, optimal Java 21 reference solution, and Big-O complexity.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenCoding('All')}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            <span>Open Coding Studio</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-slate-200 dark:border-slate-800 pt-6 gap-x-8 gap-y-4">
          {CODING_CATEGORIES.map((category) => {
            const catProblems = ALL_CODING_QUESTIONS.filter((q) => q.category === category);
            const catSolved = catProblems.filter(
              (q) => progressMap[q.id]?.status === 'mastered'
            ).length;

            return (
              <button
                key={category}
                type="button"
                onClick={() => onOpenCoding(category)}
                className="group flex items-center justify-between py-2.5 border-b border-slate-100 dark:border-slate-800 text-left hover:border-blue-600/40 transition-colors"
              >
                <span className="text-sm font-medium text-slate-800 dark:text-slate-200 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                  {category}
                </span>
                <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                  {catSolved} / {catProblems.length}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
