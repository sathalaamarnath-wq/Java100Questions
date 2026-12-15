import { useState } from 'react';
import { Moon, SlidersHorizontal, Sun, X } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StudyProvider, useStudy } from './context/StudyContext';
import { Header } from './components/Header';
import { OverviewPage } from './components/OverviewPage';
import { ConceptsWorkspace } from './components/ConceptsWorkspace';
import { CodingWorkspace } from './components/CodingWorkspace';
import { BookmarksView } from './components/BookmarksView';
import { ProfileModal } from './components/ProfileModal';
import type { AppSection, CodingCategory, ConceptId } from './types/interview';

function AppShell() {
  const { syncError, clearSyncError, theme, toggleTheme } = useStudy();

  const [activeSection, setActiveSection] = useState<AppSection>('overview');
  const [selectedConceptId, setSelectedConceptId] = useState<ConceptId>('core-java');
  const [conceptMode, setConceptMode] = useState<'list' | 'flashcard'>('list');
  const [focusQuestionId, setFocusQuestionId] = useState<string | null>(null);
  const [selectedCodingCategory, setSelectedCodingCategory] = useState<CodingCategory | 'All'>('All');
  const [focusCodingId, setFocusCodingId] = useState<string | null>(null);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const handleNavigate = (section: AppSection) => {
    setActiveSection(section);
    if (section !== 'concepts') {
      setFocusQuestionId(null);
    }
    if (section !== 'coding') {
      setFocusCodingId(null);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleOpenConcept = (conceptId: ConceptId, startFlashcards = false) => {
    setSelectedConceptId(conceptId);
    setConceptMode(startFlashcards ? 'flashcard' : 'list');
    setFocusQuestionId(null);
    setActiveSection('concepts');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleOpenCoding = (category: CodingCategory | 'All' = 'All') => {
    setSelectedCodingCategory(category);
    setFocusCodingId(null);
    setActiveSection('coding');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleJumpToConcept = (conceptId: ConceptId, questionId: string) => {
    setSelectedConceptId(conceptId);
    setConceptMode('list');
    setFocusQuestionId(questionId);
    setActiveSection('concepts');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleJumpToCoding = (codingId: string) => {
    setSelectedCodingCategory('All');
    setFocusCodingId(codingId);
    setActiveSection('coding');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Header
        activeSection={activeSection}
        onNavigate={handleNavigate}
        onOpenProfile={() => setProfileModalOpen(true)}
      />

      {syncError && (
        <div
          role="alert"
          className="bg-amber-50 dark:bg-amber-950/60 border-b border-amber-200 dark:border-amber-900"
        >
          <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4 text-xs text-amber-900 dark:text-amber-200">
            <span>Cloud sync notice: {syncError}</span>
            <button
              type="button"
              onClick={clearSyncError}
              aria-label="Dismiss sync notice"
              className="p-1 rounded hover:bg-amber-200/60 dark:hover:bg-amber-900/60 transition-colors shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <div className="flex-1">
        {activeSection === 'overview' && (
          <OverviewPage
            onOpenConcept={handleOpenConcept}
            onOpenCoding={handleOpenCoding}
            onOpenBookmarks={() => handleNavigate('bookmarks')}
            onOpenPreferences={() => setProfileModalOpen(true)}
          />
        )}

        {activeSection === 'concepts' && (
          <ConceptsWorkspace
            selectedConceptId={selectedConceptId}
            initialMode={conceptMode}
            focusQuestionId={focusQuestionId}
            onSelectConcept={(id) => {
              setSelectedConceptId(id);
              setFocusQuestionId(null);
            }}
            onOpenCoding={() => handleOpenCoding('All')}
          />
        )}

        {activeSection === 'coding' && (
          <CodingWorkspace
            initialCategory={selectedCodingCategory}
            focusCodingId={focusCodingId}
            onClearFocus={() => setFocusCodingId(null)}
          />
        )}

        {activeSection === 'bookmarks' && (
          <BookmarksView
            onJumpToConcept={handleJumpToConcept}
            onJumpToCoding={handleJumpToCoding}
            onStartStudying={() => handleOpenConcept('core-java', false)}
          />
        )}
      </div>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 mt-12">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display font-semibold text-slate-800 dark:text-slate-200">
              JVMPrep
            </span>
            <span aria-hidden="true">·</span>
            <span>800 Concept Questions &amp; 100 Java Coding Challenges</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setProfileModalOpen(true)}
              className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Preferences</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
            </button>
          </div>
        </div>
      </footer>

      <ProfileModal open={profileModalOpen} onClose={() => setProfileModalOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StudyProvider>
        <AppShell />
      </StudyProvider>
    </ErrorBoundary>
  );
}
