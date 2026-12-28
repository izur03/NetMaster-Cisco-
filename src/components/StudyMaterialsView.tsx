import { useState } from 'react';
import { BookOpen, CheckCircle2, Copy, Check, ExternalLink, Sparkles } from 'lucide-react';
import { ALL_LESSONS, CERT_METADATA, CURRICULUM_MODULES } from '../data/curriculum';
import { AppState, CertLevel, DomainCategory, Lesson, NavSection } from '../types';
import { TopologyDiagram } from './TopologyDiagram';

interface StudyMaterialsViewProps {
  state: AppState;
  selectedLessonId: string | null;
  onSelectLesson: (lessonId: string) => void;
  onCompleteLesson: (lessonId: string, domain: DomainCategory, minutes: number) => void;
  onAskTutor: (prompt: string) => void;
  onNavigate: (section: NavSection) => void;
}

export function StudyMaterialsView({
  state,
  selectedLessonId,
  onSelectLesson,
  onCompleteLesson,
  onAskTutor,
  onNavigate,
}: StudyMaterialsViewProps) {
  const [certFilter, setCertFilter] = useState<'ALL' | CertLevel>('ALL');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [quizChoice, setQuizChoice] = useState<Record<number, number>>({});

  const visibleModules = CURRICULUM_MODULES.filter((m) => certFilter === 'ALL' || m.cert === certFilter);
  const lesson: Lesson =
    ALL_LESSONS.find((l) => l.id === selectedLessonId) ??
    visibleModules[0]?.lessons[0] ??
    ALL_LESSONS[0];

  const isCompleted = state.completedLessons.includes(lesson.id);

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Lesson Selector Column */}
      <aside className="xl:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden xl:sticky xl:top-20">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 space-y-3">
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Katalog Modul & Materi
          </div>
          <div className="flex flex-wrap gap-1">
            {(['ALL', 'CCNA', 'CCNP_ENCOR', 'CCNP_ENARSI', 'CCIE'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setCertFilter(f)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  certFilter === f
                    ? 'bg-sky-500 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {f === 'ALL' ? 'Semua' : CERT_METADATA[f].shortName}
              </button>
            ))}
          </div>
        </div>

        <div className="max-h-[65vh] overflow-y-auto divide-y divide-slate-200 dark:divide-slate-800">
          {visibleModules.map((mod) => (
            <div key={mod.id} className="p-3 space-y-1">
              <div className="px-2 py-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {CERT_METADATA[mod.cert].shortName} · {mod.code} {mod.title}
              </div>
              {mod.lessons.map((l) => {
                const active = l.id === lesson.id;
                const done = state.completedLessons.includes(l.id);
                return (
                  <button
                    key={l.id}
                    onClick={() => {
                      onSelectLesson(l.id);
                      setQuizChoice({});
                    }}
                    className={`w-full text-left px-3 py-2.5 rounded-lg text-xs transition-colors flex items-start gap-2.5 cursor-pointer ${
                      active
                        ? 'bg-sky-500/10 text-sky-700 dark:text-sky-300 font-semibold'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    ) : (
                      <BookOpen className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <div className="leading-snug">{l.title}</div>
                      <div className="text-[11px] font-normal text-slate-500 dark:text-slate-400 mt-0.5">
                        {l.skillLevel} · {l.durationMin} mnt
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </aside>

      {/* Main Lesson Content */}
      <article className="xl:col-span-8 space-y-6">
        <header className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 sm:p-7 space-y-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {CERT_METADATA[lesson.cert].code} · {lesson.domain} · {lesson.skillLevel} · {lesson.durationMin} menit
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 [text-wrap:balance]">
            {lesson.title}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Catatan Platform: {lesson.platformNote}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => onCompleteLesson(lesson.id, lesson.domain, lesson.durationMin)}
              disabled={isCompleted}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isCompleted
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 cursor-default'
                  : 'bg-sky-500 hover:bg-sky-400 text-white'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isCompleted ? 'Materi Selesai' : 'Tandai Selesai'}</span>
            </button>
            <button
              onClick={() => {
                onAskTutor(`Jelaskan lebih dalam mengenai "${lesson.title}" (${CERT_METADATA[lesson.cert].code}), termasuk contoh konfigurasi tambahan dan skenario troubleshooting nyata.`);
                onNavigate('tutor');
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:border-sky-500 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-sky-500" />
              <span>Tanya AI Tutor</span>
            </button>
          </div>
        </header>

        {/* Objectives & Theory */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 sm:p-7 space-y-6">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
              01. Tujuan Pembelajaran
            </h2>
            <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
              {lesson.objectives.map((obj, idx) => (
                <li key={idx}>{obj}</li>
              ))}
            </ul>
          </div>

          <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              02. Teori & Konsep Inti
            </h2>
            {lesson.theory.map((p, idx) => (
              <p key={idx} className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl">
                {p}
              </p>
            ))}
          </div>

          {lesson.diagram && (
            <div className="pt-5 border-t border-slate-200 dark:border-slate-800">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
                03. Diagram Topologi
              </h2>
              <TopologyDiagram
                title={lesson.diagram.title}
                caption={lesson.diagram.caption}
                nodes={lesson.diagram.nodes}
                links={lesson.diagram.links}
              />
            </div>
          )}

          <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              04. Penjelasan Teknis Mendalam
            </h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl">
              {lesson.technicalExplanation}
            </p>
          </div>
        </section>

        {/* Configuration & Simulated Output */}
        {(lesson.configuration || lesson.simulatedOutput) && (
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 sm:p-7 space-y-6">
            {lesson.configuration && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      05. Contoh Konfigurasi — {lesson.configuration.label}
                    </h2>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Platform referensi: {lesson.configuration.platform}
                    </div>
                  </div>
                  <button
                    onClick={() => handleCopy('cfg', lesson.configuration!.code)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:border-sky-500 cursor-pointer"
                  >
                    {copiedKey === 'cfg' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'cfg' ? 'Disalin' : 'Salin CLI'}</span>
                  </button>
                </div>
                <pre className="p-4 rounded-lg bg-[#0B1120] text-sky-100 font-mono text-xs leading-relaxed overflow-x-auto border border-slate-800">
                  {lesson.configuration.code}
                </pre>
              </div>
            )}

            {lesson.simulatedOutput && (
              <div className="space-y-2.5 pt-5 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    06. Simulated Command Output
                  </h2>
                  <span className="text-[11px] font-mono text-amber-600 dark:text-amber-400">
                    Simulasi Pembelajaran
                  </span>
                </div>
                <pre className="p-4 rounded-lg bg-[#090F1D] text-emerald-300 font-mono text-xs leading-relaxed overflow-x-auto border border-slate-800">
                  {`${lesson.simulatedOutput.command}\n${lesson.simulatedOutput.output}`}
                </pre>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {lesson.simulatedOutput.note}
                </p>
              </div>
            )}
          </section>
        )}

        {/* Verification, Troubleshooting, Quiz & References */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 sm:p-7 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2.5">
                07. Perintah Verifikasi
              </h2>
              <div className="space-y-1.5">
                {lesson.verificationCommands.map((cmd) => (
                  <div key={cmd} className="font-mono text-xs px-3 py-2 rounded-md bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-sky-300">
                    {cmd}
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2.5">
                08. Troubleshooting & Praktik
              </h2>
              <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4 leading-relaxed">
                {lesson.troubleshootingTips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-sky-700 dark:text-sky-300 bg-sky-500/10 rounded-lg p-3">
                Latihan Praktik: {lesson.practicalTask}
              </p>
            </div>
          </div>

          {/* Quick Quiz */}
          {lesson.quiz.map((q, qIdx) => {
            const chosen = quizChoice[qIdx];
            const answered = chosen !== undefined;
            return (
              <div key={qIdx} className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  09. Evaluasi Pemahaman Cepat
                </h2>
                <p className="text-sm text-slate-800 dark:text-slate-200">{q.question}</p>
                <div className="space-y-2">
                  {q.options.map((opt, oIdx) => {
                    const isSelected = chosen === oIdx;
                    const isCorrect = oIdx === q.correctIndex;
                    let cls = 'border-slate-200 dark:border-slate-800 hover:border-sky-500/60';
                    if (answered) {
                      if (isCorrect) cls = 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
                      else if (isSelected) cls = 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300';
                    }
                    return (
                      <button
                        key={oIdx}
                        onClick={() => setQuizChoice((prev) => ({ ...prev, [qIdx]: oIdx }))}
                        className={`w-full text-left px-4 py-2.5 rounded-lg border text-xs transition-colors cursor-pointer ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {answered && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 p-3 rounded-lg leading-relaxed">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {chosen === q.correctIndex ? 'Benar — ' : 'Belum tepat — '}
                    </span>
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}

          {/* References */}
          <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Referensi Teknis
            </h2>
            <div className="space-y-1.5">
              {lesson.references.map((ref) => (
                <a
                  key={ref.url}
                  href={ref.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between gap-2 text-xs text-sky-600 dark:text-sky-400 hover:underline py-1"
                >
                  <span>
                    {ref.title} {ref.version ? `(${ref.version})` : ''} — {ref.topics}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
              ))}
            </div>
          </div>
        </section>
      </article>
    </div>
  );
}
