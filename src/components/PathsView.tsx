import { ArrowRight, Calendar, CheckCircle2, Lock } from 'lucide-react';
import { CERT_METADATA, CURRICULUM_MODULES } from '../data/curriculum';
import { AppState, CertLevel, StudyPlanConfig } from '../types';

interface PathsViewProps {
  state: AppState;
  onSetCert: (cert: CertLevel) => void;
  onUpdateStudyPlan: (patch: Partial<StudyPlanConfig>) => void;
  onOpenLesson: (lessonId: string) => void;
}

const TRACKS: { id: StudyPlanConfig['track']; label: string; duration: string; focus: string }[] = [
  { id: 'CCNA_90', label: 'CCNA dalam 90 Hari', duration: '12 Minggu', focus: 'Fundamental, Switching, IPv4/IPv6, OSPF, Security, Automation' },
  { id: 'CCNP_180', label: 'CCNP Enterprise dalam 180 Hari', duration: '24 Minggu', focus: 'ENCOR 350-401 + ENARSI 300-410 & Lab Path Control' },
  { id: 'CCIE_365', label: 'Persiapan CCIE EI dalam 365 Hari', duration: '52 Minggu', focus: 'Desain kompleks, BGP/MPLS/Multicast, IaC & Lab Terpadu' },
];

export function PathsView({ state, onSetCert, onUpdateStudyPlan, onOpenLesson }: PathsViewProps) {
  const isModuleUnlocked = (prereqId?: string) => {
    if (!prereqId) return true;
    const prereqMod = CURRICULUM_MODULES.find((m) => m.id === prereqId);
    if (!prereqMod) return true;
    return prereqMod.lessons.every((l) => state.completedLessons.includes(l.id));
  };

  return (
    <div className="space-y-6">
      {/* Study Plan Configurator */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Jadwal & Rencana Belajar Mandiri
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Rencana belajar terstruktur — bukan jaminan kelulusan resmi sertifikasi Cisco.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 self-start">
            {([30, 60, 90, 120] as const).map((min) => (
              <button
                key={min}
                onClick={() => onUpdateStudyPlan({ dailyMinutes: min })}
                className={`px-3 py-1.5 rounded-md text-xs font-medium tabular-nums transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  state.studyPlan.dailyMinutes === min
                    ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {min} mnt/hari
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {TRACKS.map((tr) => {
            const active = state.studyPlan.track === tr.id;
            return (
              <button
                key={tr.id}
                onClick={() => onUpdateStudyPlan({ track: tr.id })}
                className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  active
                    ? 'border-sky-500 bg-sky-500/5 dark:bg-sky-500/10'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-mono text-slate-500 dark:text-slate-400 inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {tr.duration}
                  </span>
                  {active && <span className="text-sky-600 dark:text-sky-400 font-semibold">Aktif</span>}
                </div>
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{tr.label}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{tr.focus}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Certification Roadmap */}
      <div className="space-y-6">
        {(['CCNA', 'CCNP_ENCOR', 'CCNP_ENARSI', 'CCIE'] as CertLevel[]).map((cert) => {
          const info = CERT_METADATA[cert];
          const modules = CURRICULUM_MODULES.filter((m) => m.cert === cert);
          const isCurrent = state.profile.activeCert === cert;
          return (
            <section
              key={cert}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden"
            >
              <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {info.level} · {info.code}
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                    {info.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
                    {info.description}
                  </p>
                </div>
                <button
                  onClick={() => onSetCert(cert)}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-sky-500/15 text-sky-600 dark:text-sky-400 border border-sky-500/30'
                      : 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:opacity-90'
                  }`}
                >
                  {isCurrent ? 'Jalur Aktif' : 'Pilih Jalur'}
                </button>
              </div>

              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {modules.map((mod) => {
                  const unlocked = isModuleUnlocked(mod.prerequisiteModuleId);
                  const doneCount = mod.lessons.filter((l) => state.completedLessons.includes(l.id)).length;
                  return (
                    <div key={mod.id} className="p-4 sm:p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {!unlocked && <Lock className="w-3.5 h-3.5 text-slate-400" />}
                            <span>
                              {mod.code}. {mod.title}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            Bobot blueprint {mod.weightPercent} · {mod.description}
                          </div>
                        </div>
                        <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          {doneCount}/{mod.lessons.length} materi
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {mod.lessons.map((lesson) => {
                          const completed = state.completedLessons.includes(lesson.id);
                          return (
                            <button
                              key={lesson.id}
                              onClick={() => onOpenLesson(lesson.id)}
                              className="text-left p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-sky-500/60 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  {completed ? (
                                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                                  ) : (
                                    <span className="w-4 h-4 rounded-full border border-slate-300 dark:border-slate-600 shrink-0" />
                                  )}
                                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                                    {lesson.title}
                                  </span>
                                </div>
                                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 pl-6">
                                  {lesson.skillLevel} · {lesson.durationMin} mnt · {lesson.domain}
                                </div>
                              </div>
                              <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
