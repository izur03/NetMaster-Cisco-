import { useState } from 'react';
import { Download, Moon, Sun, Upload, RotateCcw } from 'lucide-react';
import { CERT_METADATA } from '../data/curriculum';
import { AppState, CertLevel, UserProfile } from '../types';

interface SettingsViewProps {
  state: AppState;
  onToggleTheme: () => void;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onExportJson: () => string;
  onImportJson: (raw: string) => boolean;
  onReset: () => void;
}

export function SettingsView({
  state,
  onToggleTheme,
  onUpdateProfile,
  onExportJson,
  onImportJson,
  onReset,
}: SettingsViewProps) {
  const [name, setName] = useState(state.profile.name);
  const [email, setEmail] = useState(state.profile.email);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSaveProfile = () => {
    onUpdateProfile({ name: name.trim() || 'Network Engineer', email: email.trim() || 'learner@netmaster.local' });
    setFeedback('Profil lokal berhasil diperbarui.');
    setTimeout(() => setFeedback(null), 2500);
  };

  const handleDownloadBackup = () => {
    const json = onExportJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `netmaster-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback('Cadangan progres JSON berhasil diunduh.');
  };

  const handleImportFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImportJson(String(reader.result ?? ''));
      setFeedback(ok ? 'Progres berhasil dipulihkan dari file JSON.' : 'Format file JSON tidak valid.');
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-3xl space-y-6">
      {feedback && (
        <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-700 dark:text-emerald-300">
          {feedback}
        </div>
      )}

      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-5">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Profil Pembelajar (Offline-First)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="space-y-1.5">
            <label className="text-slate-500 dark:text-slate-400">Nama</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-slate-500 dark:text-slate-400">Email Lokal</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-slate-500 dark:text-slate-400">Target Sertifikasi Utama</label>
            <select
              value={state.profile.activeCert}
              onChange={(e) => onUpdateProfile({ activeCert: e.target.value as CertLevel })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
            >
              {(['CCNA', 'CCNP_ENCOR', 'CCNP_ENARSI', 'CCIE'] as CertLevel[]).map((c) => (
                <option key={c} value={c}>
                  {CERT_METADATA[c].code}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-slate-500 dark:text-slate-400">Target Passing Score Default (%)</label>
            <input
              type="number"
              min={60}
              max={95}
              value={state.profile.passingScorePercent}
              onChange={(e) => onUpdateProfile({ passingScorePercent: Math.min(95, Math.max(60, Number(e.target.value))) })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono"
            />
          </div>
        </div>
        <button
          onClick={handleSaveProfile}
          className="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-white text-xs font-semibold cursor-pointer"
        >
          Simpan Profil
        </button>
      </section>

      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Tampilan Antarmuka</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Mode saat ini: {state.theme === 'dark' ? 'Dark Mode (Enterprise Slate)' : 'Light Mode'}
          </p>
        </div>
        <button
          onClick={onToggleTheme}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer hover:border-sky-500"
        >
          {state.theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          <span>{state.theme === 'dark' ? 'Ubah ke Terang' : 'Ubah ke Gelap'}</span>
        </button>
      </section>

      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Penyimpanan Offline & Cadangan Data</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Seluruh progres, riwayat ujian, flashcard SRS, dan percakapan tutor disimpan secara lokal di perangkat Anda. Ekspor ke JSON untuk cadangan atau pemindahan antar perangkat.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleDownloadBackup}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Ekspor Progres (JSON)</span>
          </button>

          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer hover:border-sky-500">
            <Upload className="w-4 h-4" />
            <span>Impor Progres (JSON)</span>
            <input
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => handleImportFile(e.target.files?.[0])}
            />
          </label>
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
          {!confirmReset ? (
            <button
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Seluruh Progres Belajar</span>
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="text-rose-600 dark:text-rose-400 font-medium">Yakin ingin menghapus seluruh progres lokal?</span>
              <button
                onClick={() => {
                  onReset();
                  setConfirmReset(false);
                  setFeedback('Seluruh progres telah direset.');
                }}
                className="px-3 py-1.5 rounded-md bg-rose-600 text-white font-semibold cursor-pointer"
              >
                Ya, Hapus
              </button>
              <button
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 cursor-pointer"
              >
                Batal
              </button>
            </div>
          )}
        </div>
      </section>

      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
        Disclaimer: NetMaster adalah platform pembelajaran independen dan bukan produk resmi, afiliasi, atau program sertifikasi dari Cisco Systems, Inc. Cisco, CCNA, CCNP, dan CCIE adalah merek dagang dari Cisco Systems, Inc. Seluruh output perangkat di dalam simulator ditandai sebagai simulasi pembelajaran.
      </p>
    </div>
  );
}
