import { ArrowRight, BookOpen, CheckCircle2, Clock, Flame, Layers, ShieldAlert, Terminal } from 'lucide-react';
import { ALL_LESSONS, CERT_METADATA, CURRICULUM_MODULES } from '../data/curriculum';
import { ENTERPRISE_LABS } from '../data/enterpriseLabs';
import { CLI_SCENARIOS, TROUBLESHOOT_TICKETS } from '../data/labs';
import { AppState, CertLevel, DomainCategory, NavSection } from '../types';

interface DashboardViewProps {
  state: AppState;
  onNavigate: (section: NavSection) => void;
  onOpenLesson: (lessonId: string) => void;
  onOpenLab: (labId: string) => void;
  onSetCert: (cert: CertLevel) => void;
}

const DOMAIN_ORDER: DomainCategory[] = [
  'Fundamentals',
  'Switching',
  'Routing',
  'Services',
  'Security',
  'Automation',
  'Design',
  'Troubleshooting',
];

export function DashboardView({ state, onNavigate, onOpenLesson, onOpenLab, onSetCert }: DashboardViewProps) {
  const activeCert = state.profile.activeCert;
  const certInfo = CERT_METADATA[activeCert];
  const totalLessons = ALL_LESSONS.length;
  const completedCount = state.completedLessons.length;
  const overallProgress = totalLessons ? Math.round((completedCount / totalLessons) * 100) : 0;

  const certLessons = ALL_LESSONS.filter((l) => l.cert === activeCert);
  const certDone = certLessons.filter((l) => state.completedLessons.includes(l.id)).length;
  const nextLesson =
    certLessons.find((l) => !state.completedLessons.includes(l.id)) ??
    ALL_LESSONS.find((l) => !state.completedLessons.includes(l.id)) ??
    ALL_LESSONS[0];

  const studyHours = (state.studyMinutesLogged / 60).toFixed(1);
  const cliDone = Object.keys(state.completedCli).length;
  const ticketsDone = Object.keys(state.completedTickets).length;
  const avgExam =
    state.examHistory.length > 0
      ? Math.round(state.examHistory.reduce((acc, r) => acc + r.scorePercent, 0) / state.examHistory.length)
      : null;

  // Internal readiness estimator (explicitly labeled as internal estimate)
  const calcReadiness = (cert: CertLevel) => {
    const cLessons = ALL_LESSONS.filter((l) => l.cert === cert);
    const lRatio = cLessons.length ? cLessons.filter((l) => state.completedLessons.includes(l.id)).length / cLessons.length : 0;
    const cExams = state.examHistory.filter((e) => e.cert === cert);
    const eRatio = cExams.length ? Math.max(...cExams.map((e) => e.scorePercent)) / 100 : 0;
    return Math.round((lRatio * 0.55 + eRatio * 0.45) * 100);
  };

  const sortedDomains = [...DOMAIN_ORDER].sort((a, b) => state.domainMastery[a] - state.domainMastery[b]);
  const weakTopics = sortedDomains.slice(0, 3);
  const strongTopics = [...sortedDomains].reverse().slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900">
        <img
          src="/src/assets/images/hero_enterprise_network_1798453544098.jpg"
          alt="Koridor data center enterprise modern"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B1120] via-[#0B1120]/90 to-[#0B1120]/55" />
        <div className="relative p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="text-xs font-medium text-sky-400">
              {certInfo.level} · {certInfo.blueprintRef}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
              {certInfo.name}
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed max-w-xl">
              {certInfo.description}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-2">
              {(['CCNA', 'CCNP_ENCOR', 'CCNP_ENARSI', 'CCIE'] as CertLevel[]).map((cert) => (
                <button
                  key={cert}
                  onClick={() => onSetCert(cert)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeCert === cert
                      ? 'bg-sky-500 text-white'
                      : 'bg-slate-800/80 text-slate-200 hover:bg-slate-700/80 border border-slate-700'
                  }`}
                >
                  {CERT_METADATA[cert].shortName}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0">
            <button
              onClick={() => onOpenLesson(nextLesson.id)}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Lanjutkan Belajar</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <span className="text-xs text-slate-400 text-left lg:text-right">
              Berikutnya: {nextLesson.title}
            </span>
          </div>
        </div>
      </section>

      {/* Primary KPI Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Progres Kurikulum',
            value: `${overallProgress}%`,
            detail: `${completedCount}/${totalLessons} modul selesai`,
            icon: BookOpen,
          },
          {
            label: 'Jam Belajar Tercatat',
            value: `${studyHours} jam`,
            detail: `Target harian ${state.studyPlan.dailyMinutes} mnt`,
            icon: Clock,
          },
          {
            label: 'Streak Harian',
            value: `${state.streakDays} hari`,
            detail: 'Konsistensi belajar aktif',
            icon: Flame,
          },
          {
            label: 'Skor Ujian Rata-Rata',
            value: avgExam !== null ? `${avgExam}%` : '—',
            detail: `${state.examHistory.length} riwayat ujian`,
            icon: CheckCircle2,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 sm:p-5"
            >
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
                <span className="text-xs font-medium">{kpi.label}</span>
                <Icon className="w-4 h-4" />
              </div>
              <div className="text-2xl font-bold text-slate-900 dark:text-slate-50 tabular-nums">
                {kpi.value}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                {kpi.detail}
              </div>
            </div>
          );
        })}
      </section>

      {/* Main Split: Readiness + Skill Bars */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 sm:p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Penguasaan per Domain Kompetensi
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Diperbarui otomatis dari materi selesai, latihan CLI, troubleshooting, dan hasil ujian.
              </p>
            </div>
          </div>

          <div className="space-y-3.5">
            {DOMAIN_ORDER.map((domain) => {
              const score = state.domainMastery[domain] ?? 0;
              return (
                <div key={domain} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-300">{domain}</span>
                    <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">{score}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        score >= 70 ? 'bg-emerald-500' : score >= 35 ? 'bg-sky-500' : 'bg-amber-500'
                      }`}
                      style={{ width: `${Math.max(score, 2)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <div className="font-semibold text-amber-600 dark:text-amber-400 mb-1.5">Perlu Prioritas (Topik Lemah)</div>
              <div className="text-slate-600 dark:text-slate-300">
                {weakTopics.map((d) => `${d} (${state.domainMastery[d]}%)`).join(' · ')}
              </div>
            </div>
            <div>
              <div className="font-semibold text-emerald-600 dark:text-emerald-400 mb-1.5">Penguasaan Tertinggi</div>
              <div className="text-slate-600 dark:text-slate-300">
                {strongTopics.map((d) => `${d} (${state.domainMastery[d]}%)`).join(' · ')}
              </div>
            </div>
          </div>
        </section>

        <section className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Estimasi Kesiapan Internal
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Estimasi internal aplikasi berdasarkan progres materi dan ujian — bukan prediksi resmi hasil ujian Cisco.
              </p>
            </div>

            <div className="space-y-3">
              {(['CCNA', 'CCNP_ENCOR', 'CCNP_ENARSI', 'CCIE'] as CertLevel[]).map((cert) => {
                const readiness = calcReadiness(cert);
                const modulesCount = CURRICULUM_MODULES.filter((m) => m.cert === cert).length;
                return (
                  <button
                    key={cert}
                    onClick={() => {
                      onSetCert(cert);
                      onNavigate('paths');
                    }}
                    className="w-full text-left p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-sky-500/60 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {CERT_METADATA[cert].code}
                      </span>
                      <span className="font-mono tabular-nums text-sky-600 dark:text-sky-400 font-semibold">
                        {readiness}%
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden mb-1.5">
                      <div className="h-full bg-sky-500 rounded-full" style={{ width: `${Math.max(readiness, 2)}%` }} />
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {modulesCount} modul · Klik untuk membuka jalur
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between">
            <span>
              Jalur aktif: {certDone}/{certLessons.length} selesai
            </span>
            <button
              onClick={() => onNavigate('exam')}
              className="font-medium text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
            >
              Mulai Simulasi Ujian
            </button>
          </div>
        </section>
      </div>

      {/* Quick Interactive Workbenches */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          onClick={() => onNavigate('cli')}
          className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] hover:border-sky-500/60 p-5 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between text-sky-600 dark:text-sky-400 mb-3">
            <Terminal className="w-5 h-5" />
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {cliDone}/{CLI_SCENARIOS.length} skenario
            </span>
          </div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-sky-500 transition-colors">
            Cisco IOS CLI Trainer
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
            Latihan User EXEC, Privileged, Global, Interface, VLAN, dan Router OSPF dengan evaluasi otomatis.
          </p>
        </button>

        <button
          onClick={() => onNavigate('lab')}
          className="text-left rounded-xl border border-sky-500/40 bg-white dark:bg-[#111827] hover:border-sky-500 p-5 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between text-sky-600 dark:text-sky-400 mb-3">
            <Layers className="w-5 h-5" />
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {Object.keys(state.labAttempts).length}/{ENTERPRISE_LABS.length} skenario
            </span>
          </div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-sky-500 transition-colors">
            Enterprise Network Lab
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
            15 lab skala CCIE dengan Learning/Exam Mode, fault injection, penilaian otomatis, dan ekspor GNS3/EVE-NG/CML.
          </p>
        </button>

        <button
          onClick={() => onNavigate('troubleshooting')}
          className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] hover:border-sky-500/60 p-5 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between text-sky-600 dark:text-sky-400 mb-3">
            <ShieldAlert className="w-5 h-5" />
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {ticketsDone}/{TROUBLESHOOT_TICKETS.length} tiket
            </span>
          </div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-sky-500 transition-colors">
            Troubleshooting Challenge
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
            Diagnosis tiket OSPF EXSTART, VLAN hilang di trunk, eBGP Idle, dan loop redistribusi dengan verifikasi perbaikan.
          </p>
        </button>
      </section>

      {/* Featured Enterprise Labs */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Skenario Unggulan Enterprise Network Lab
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Klik skenario untuk langsung membuka topologi, tabel IP, konsol perangkat, dan fault injection.
            </p>
          </div>
          <button
            onClick={() => onNavigate('lab')}
            className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap cursor-pointer"
          >
            Lihat Semua (15)
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[ENTERPRISE_LABS[0], ENTERPRISE_LABS[2], ENTERPRISE_LABS[14]].map((lab) => {
            const attempt = state.labAttempts[lab.id];
            return (
              <button
                key={lab.id}
                onClick={() => onOpenLab(lab.id)}
                className="text-left p-4 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-sky-500/60 transition-colors space-y-1.5 cursor-pointer"
              >
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  <span>Lab {String(lab.number).padStart(2, '0')} · {CERT_METADATA[lab.cert].shortName}</span>
                  {attempt && <span className="text-emerald-500 font-semibold">{attempt.percent}%</span>}
                </div>
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{lab.title}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{lab.summary}</div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
