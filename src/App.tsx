import { useState } from 'react';
import {
  Activity,
  BookOpen,
  Calculator,
  ClipboardCheck,
  Compass,
  Layers,
  LayoutDashboard,
  Menu,
  Moon,
  Network,
  Route,
  Settings,
  ShieldAlert,
  Sparkles,
  Sun,
  Terminal,
  X,
} from 'lucide-react';
import { AiTutorView } from './components/AiTutorView';
import { CliTrainerView } from './components/CliTrainerView';
import { DashboardView } from './components/DashboardView';
import { EnterpriseLabView } from './components/EnterpriseLabView';
import { ExamSimulatorView } from './components/ExamSimulatorView';
import { FlashcardsView } from './components/FlashcardsView';
import { PathsView } from './components/PathsView';
import { ProgressView } from './components/ProgressView';
import { RoutingTrainerView } from './components/RoutingTrainerView';
import { SettingsView } from './components/SettingsView';
import { StudyMaterialsView } from './components/StudyMaterialsView';
import { SubnettingView } from './components/SubnettingView';
import { TroubleshootingView } from './components/TroubleshootingView';
import { CERT_METADATA } from './data/curriculum';
import { useAppStore } from './store/useAppStore';
import { NavSection } from './types';

const NAV_GROUPS: { label: string; items: { id: NavSection; label: string; icon: typeof LayoutDashboard }[] }[] = [
  {
    label: 'Utama',
    items: [
      { id: 'lab', label: 'Enterprise Lab', icon: Network },
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'paths', label: 'Certification Path', icon: Compass },
      { id: 'materials', label: 'Study Materials', icon: BookOpen },
      { id: 'flashcards', label: 'Flashcards SRS', icon: Layers },
    ],
  },
  {
    label: 'Latihan Teknis',
    items: [
      { id: 'cli', label: 'CLI Trainer', icon: Terminal },
      { id: 'subnetting', label: 'Subnetting', icon: Calculator },
      { id: 'routing', label: 'Routing Trainer', icon: Route },
      { id: 'troubleshooting', label: 'Troubleshooting', icon: ShieldAlert },
    ],
  },
  {
    label: 'Evaluasi & AI',
    items: [
      { id: 'tutor', label: 'AI Network Tutor', icon: Sparkles },
      { id: 'exam', label: 'Exam Simulator', icon: ClipboardCheck },
      { id: 'progress', label: 'Progress & Referensi', icon: Activity },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  },
];

const SECTION_TITLES: Record<NavSection, string> = {
  dashboard: 'Dashboard',
  paths: 'Certification Path',
  materials: 'Study Materials',
  cli: 'Cisco IOS CLI Trainer',
  lab: 'Enterprise Network Lab',
  subnetting: 'Subnetting Trainer',
  routing: 'Routing Protocol Trainer',
  troubleshooting: 'Troubleshooting Challenge',
  tutor: 'AI Network Tutor',
  exam: 'Exam Simulator',
  flashcards: 'Flashcards & Spaced Repetition',
  progress: 'Progress & Referensi Resmi',
  settings: 'Settings & Offline Backup',
};

export default function App() {
  const store = useAppStore();
  const { state } = store;

  const [activeNav, setActiveNav] = useState<NavSection>('dashboard');
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [selectedLabId, setSelectedLabId] = useState<string | null>(null);
  const [tutorDraft, setTutorDraft] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigate = (section: NavSection) => {
    setActiveNav(section);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0 });
  };

  const openLesson = (lessonId: string) => {
    setSelectedLessonId(lessonId);
    navigate('materials');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="h-16 px-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
        <button
          onClick={() => navigate('dashboard')}
          className="flex items-center gap-2.5 text-left cursor-pointer"
        >
          <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <rect width="28" height="28" rx="7" className="fill-sky-600" />
            <circle cx="9" cy="14" r="2.6" fill="#fff" />
            <circle cx="19" cy="8.5" r="2.6" fill="#fff" />
            <circle cx="19" cy="19.5" r="2.6" fill="#fff" />
            <path d="M11.3 12.7L16.7 9.8M11.3 15.3L16.7 18.2" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
            NetMaster
          </span>
        </button>
        <button
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          aria-label="Tutup menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="space-y-1">
            <div className="px-3 pb-1 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
              {group.label}
            </div>
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => navigate(item.id)}
                  className={`w-full min-h-[40px] px-3 py-2 rounded-lg text-[13px] font-medium flex items-center gap-2.5 transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-sky-500/10 text-sky-700 dark:text-sky-400 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-200 dark:border-slate-800 text-xs space-y-0.5 shrink-0">
        <div className="font-semibold text-slate-800 dark:text-slate-200 truncate">
          {state.profile.name}
        </div>
        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
          Target: {CERT_METADATA[state.profile.activeCert].code}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[248px] shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1525] sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-[268px] max-w-[82vw] h-full bg-white dark:bg-[#0E1525] border-r border-slate-200 dark:border-slate-800 shadow-2xl">
            {sidebarContent}
          </div>
          <div
            className="flex-1 bg-black/60"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0B1120]/95 backdrop-blur flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Buka navigasi"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
              {SECTION_TITLES[activeNav]}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={store.toggleTheme}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-sky-500 transition-colors cursor-pointer"
              aria-label="Ganti tema"
              title="Ganti Light / Dark Mode"
            >
              {state.theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={() => navigate('tutor')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Tutor</span>
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {activeNav === 'dashboard' && (
            <DashboardView
              state={state}
              onNavigate={navigate}
              onOpenLesson={openLesson}
              onOpenLab={(labId) => {
                setSelectedLabId(labId);
                navigate('lab');
              }}
              onSetCert={store.setActiveCert}
            />
          )}
          {activeNav === 'paths' && (
            <PathsView
              state={state}
              onSetCert={store.setActiveCert}
              onUpdateStudyPlan={store.updateStudyPlan}
              onOpenLesson={openLesson}
            />
          )}
          {activeNav === 'materials' && (
            <StudyMaterialsView
              state={state}
              selectedLessonId={selectedLessonId}
              onSelectLesson={setSelectedLessonId}
              onCompleteLesson={store.markLessonComplete}
              onAskTutor={(prompt) => setTutorDraft(prompt)}
              onNavigate={navigate}
            />
          )}
          {activeNav === 'cli' && (
            <CliTrainerView
              state={state}
              onCompleteScenario={store.recordCliCompletion}
            />
          )}
          {activeNav === 'lab' && (
            <EnterpriseLabView
              state={state}
              initialScenarioId={selectedLabId}
              onConsumeInitialScenario={() => setSelectedLabId(null)}
              onSaveAttempt={store.recordLabAttempt}
              onAskTutor={(prompt) => setTutorDraft(prompt)}
              onNavigate={navigate}
            />
          )}
          {activeNav === 'subnetting' && <SubnettingView />}
          {activeNav === 'routing' && <RoutingTrainerView />}
          {activeNav === 'troubleshooting' && (
            <TroubleshootingView
              state={state}
              onSolveTicket={store.recordTicketSolved}
            />
          )}
          {activeNav === 'tutor' && (
            <AiTutorView
              state={state}
              initialDraft={tutorDraft}
              onConsumeDraft={() => setTutorDraft(null)}
              onAppendMessages={store.appendTutorMessages}
              onClearHistory={store.clearTutorHistory}
            />
          )}
          {activeNav === 'exam' && (
            <ExamSimulatorView
              state={state}
              onSaveResult={store.recordExamResult}
            />
          )}
          {activeNav === 'flashcards' && (
            <FlashcardsView
              state={state}
              onReviewCard={store.reviewFlashcard}
            />
          )}
          {activeNav === 'progress' && <ProgressView state={state} />}
          {activeNav === 'settings' && (
            <SettingsView
              state={state}
              onToggleTheme={store.toggleTheme}
              onUpdateProfile={store.updateProfile}
              onExportJson={store.exportProgressJson}
              onImportJson={store.importProgressJson}
              onReset={store.resetAllProgress}
            />
          )}
        </main>
      </div>
    </div>
  );
}
