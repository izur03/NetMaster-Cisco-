import { ExternalLink } from 'lucide-react';
import { ALL_LESSONS, CERT_METADATA, OFFICIAL_REFERENCES } from '../data/curriculum';
import { ENTERPRISE_LABS } from '../data/enterpriseLabs';
import { CLI_SCENARIOS, TROUBLESHOOT_TICKETS } from '../data/labs';
import { AppState, CertLevel } from '../types';

interface ProgressViewProps {
  state: AppState;
}

export function ProgressView({ state }: ProgressViewProps) {
  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Latihan CLI Selesai</div>
          <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums mt-1">
            {Object.keys(state.completedCli).length}/{CLI_SCENARIOS.length}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Enterprise Lab Dinilai</div>
          <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums mt-1">
            {Object.keys(state.labAttempts).length}/{ENTERPRISE_LABS.length}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Tiket Troubleshooting</div>
          <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums mt-1">
            {Object.keys(state.completedTickets).length}/{TROUBLESHOOT_TICKETS.length}
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Progres per Sertifikasi</h2>
        <div className="space-y-4">
          {(['CCNA', 'CCNP_ENCOR', 'CCNP_ENARSI', 'CCIE'] as CertLevel[]).map((cert) => {
            const total = ALL_LESSONS.filter((l) => l.cert === cert).length;
            const done = ALL_LESSONS.filter((l) => l.cert === cert && state.completedLessons.includes(l.id)).length;
            const pct = total ? Math.round((done / total) * 100) : 0;
            return (
              <div key={cert} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-800 dark:text-slate-200">{CERT_METADATA[cert].code}</span>
                  <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {done}/{total} modul ({pct}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full bg-sky-500 rounded-full" style={{ width: `${Math.max(pct, 2)}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Sumber & Dokumentasi Teknis Resmi</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Platform ini adalah alat belajar independen, bukan produk resmi atau sertifikasi dari Cisco Systems.
          </p>
        </div>
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {OFFICIAL_REFERENCES.map((ref) => (
            <a
              key={ref.url}
              href={ref.url}
              target="_blank"
              rel="noreferrer"
              className="p-4 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
            >
              <div>
                <div className="text-xs font-semibold text-sky-600 dark:text-sky-400">
                  {ref.title} · {ref.version}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Pembaruan {ref.updatedAt} · {ref.topics}
                </div>
              </div>
              <ExternalLink className="w-4 h-4 text-slate-400 shrink-0" />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
