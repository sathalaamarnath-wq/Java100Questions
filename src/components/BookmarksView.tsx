import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Code2,
  FileText,
  Search,
} from 'lucide-react';
import { ALL_CODING_QUESTIONS, ALL_CONCEPT_QUESTIONS, CONCEPT_META_BY_ID } from '../data';
import { useStudy } from '../context/StudyContext';
import type { ConceptId, ProgressStatus } from '../types/interview';

interface BookmarksViewProps {
  onJumpToConcept: (conceptId: ConceptId, questionId: string) => void;
  onJumpToCoding: (codingId: string) => void;
  onStartStudying: () => void;
}

type SavedTab = 'all' | 'bookmarked' | 'review' | 'notes';

interface SavedItem {
  id: string;
  kind: 'concept' | 'coding';
  conceptId: string;
  labelNumber: string;
  categoryLabel: string;
  difficultyLabel: string;
  title: string;
  status: ProgressStatus;
  bookmarked: boolean;
  notes: string;
  updatedAt: number;
}

export function BookmarksView({
  onJumpToConcept,
  onJumpToCoding,
  onStartStudying,
}: BookmarksViewProps) {
  const { progressMap, setStatus, toggleBookmark } = useStudy();
  const [activeTab, setActiveTab] = useState<SavedTab>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const allSavedItems = useMemo<SavedItem[]>(() => {
    const items: SavedItem[] = [];

    for (const q of ALL_CONCEPT_QUESTIONS) {
      const prog = progressMap[q.id];
      if (!prog) continue;
      const hasNotes = prog.notes.trim().length > 0;
      if (prog.bookmarked || prog.status === 'review' || hasNotes) {
        items.push({
          id: q.id,
          kind: 'concept',
          conceptId: q.conceptId,
          labelNumber: `Q${String(q.number).padStart(3, '0')}`,
          categoryLabel: CONCEPT_META_BY_ID[q.conceptId].shortTitle,
          difficultyLabel: q.difficulty,
          title: q.question,
          status: prog.status,
          bookmarked: prog.bookmarked,
          notes: prog.notes,
          updatedAt: prog.updatedAt ?? 0,
        });
      }
    }

    for (const c of ALL_CODING_QUESTIONS) {
      const prog = progressMap[c.id];
      if (!prog) continue;
      const hasNotes = prog.notes.trim().length > 0;
      if (prog.bookmarked || prog.status === 'review' || hasNotes) {
        items.push({
          id: c.id,
          kind: 'coding',
          conceptId: 'coding',
          labelNumber: `C${String(c.number).padStart(3, '0')}`,
          categoryLabel: `Coding · ${c.category}`,
          difficultyLabel: c.difficulty,
          title: c.title,
          status: prog.status,
          bookmarked: prog.bookmarked,
          notes: prog.notes,
          updatedAt: prog.updatedAt ?? 0,
        });
      }
    }

    return items.sort((a, b) => b.updatedAt - a.updatedAt);
  }, [progressMap]);

  const counts = useMemo(
    () => ({
      all: allSavedItems.length,
      bookmarked: allSavedItems.filter((i) => i.bookmarked).length,
      review: allSavedItems.filter((i) => i.status === 'review').length,
      notes: allSavedItems.filter((i) => i.notes.trim().length > 0).length,
    }),
    [allSavedItems]
  );

  const visibleItems = useMemo(() => {
    const qLower = searchQuery.trim().toLowerCase();
    return allSavedItems.filter((item) => {
      if (activeTab === 'bookmarked' && !item.bookmarked) return false;
      if (activeTab === 'review' && item.status !== 'review') return false;
      if (activeTab === 'notes' && item.notes.trim().length === 0) return false;

      if (qLower) {
        const hay = `${item.labelNumber} ${item.title} ${item.categoryLabel} ${item.notes}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }, [allSavedItems, activeTab, searchQuery]);

  const handleOpenItem = (item: SavedItem) => {
    if (item.kind === 'coding') {
      onJumpToCoding(item.id);
    } else {
      onJumpToConcept(item.conceptId as ConceptId, item.id);
    }
  };

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 space-y-6">
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
        <div className="space-y-1.5">
          <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            Personal Revision Queue · Synced Across Sessions
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            Bookmarks, Review Queue &amp; Study Notes
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
            Revisit high-priority questions you bookmarked, flagged for revision, or annotated across all 8 Java backend concepts and the 100 coding challenges.
          </p>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-x-auto">
            {(
              [
                { id: 'all', label: `All Saved (${counts.all})` },
                { id: 'bookmarked', label: `Bookmarked (${counts.bookmarked})` },
                { id: 'review', label: `Needs Review (${counts.review})` },
                { id: 'notes', label: `With Notes (${counts.notes})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                  activeTab === tab.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search saved questions or notes..."
              className="w-full pl-9 pr-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>
      </section>

      {allSavedItems.length === 0 ? (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 sm:p-14 text-center space-y-4">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 mx-auto">
            <Bookmark className="w-5 h-5" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Your revision queue is empty
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Bookmark tricky interview questions, mark topics as Needs Review, or jot down personal notes as you study—they will collect here for fast pre-interview revision.
            </p>
          </div>
          <div className="pt-2">
            <button
              type="button"
              onClick={onStartStudying}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors"
            >
              <span>Browse Concept Questions</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      ) : visibleItems.length === 0 ? (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-2">
          <p className="text-base font-medium text-slate-900 dark:text-slate-100">
            No saved items match this filter
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveTab('all');
              setSearchQuery('');
            }}
            className="text-sm font-medium text-blue-700 dark:text-blue-400 hover:underline"
          >
            Show all saved items
          </button>
        </section>
      ) : (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800">
          {visibleItems.map((item) => (
            <div
              key={item.id}
              className="px-5 sm:px-6 py-4 flex flex-col md:flex-row md:items-start justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
            >
              <button
                type="button"
                onClick={() => handleOpenItem(item)}
                className="flex-1 min-w-0 text-left space-y-2"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono font-medium text-slate-700 dark:text-slate-300 tabular-nums">
                    {item.labelNumber}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    {item.kind === 'coding' && <Code2 className="w-3.5 h-3.5" />}
                    <span>{item.categoryLabel}</span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{item.difficultyLabel}</span>
                  {item.status === 'review' && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400 font-medium">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Needs Review</span>
                      </span>
                    </>
                  )}
                  {item.status === 'mastered' && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{item.kind === 'coding' ? 'Solved' : 'Mastered'}</span>
                      </span>
                    </>
                  )}
                </div>

                <h3 className="text-[15px] font-medium text-slate-900 dark:text-slate-100 leading-snug hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  {item.title}
                </h3>

                {item.notes.trim().length > 0 && (
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 flex items-start gap-1.5 pt-0.5">
                    <FileText className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" />
                    <span>{item.notes}</span>
                  </p>
                )}
              </button>

              <div className="flex items-center gap-2 shrink-0 md:pt-1">
                <button
                  type="button"
                  onClick={() =>
                    setStatus(
                      item.id,
                      item.kind,
                      item.conceptId,
                      item.status === 'mastered' ? 'review' : 'mastered'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>
                    {item.status === 'mastered'
                      ? 'Back to Review'
                      : item.kind === 'coding'
                      ? 'Mark Solved'
                      : 'Mark Mastered'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleBookmark(item.id, item.kind, item.conceptId)}
                  aria-label={item.bookmarked ? 'Remove bookmark' : 'Add bookmark'}
                  className={`p-1.5 rounded-lg border transition-colors ${
                    item.bookmarked
                      ? 'border-blue-600 text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60'
                      : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" fill={item.bookmarked ? 'currentColor' : 'none'} />
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenItem(item)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Open</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
