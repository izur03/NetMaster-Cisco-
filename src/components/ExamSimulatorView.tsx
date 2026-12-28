import { useEffect, useState } from 'react';
import { Award, CheckCircle2, Clock, RotateCcw, XCircle } from 'lucide-react';
import { CERT_METADATA } from '../data/curriculum';
import { QUESTION_BANK } from '../data/questions';
import { AppState, CertLevel, ExamQuestion, ExamResultRecord } from '../types';

interface ExamSimulatorViewProps {
  state: AppState;
  onSaveResult: (result: ExamResultRecord) => void;
}

export function ExamSimulatorView({ state, onSaveResult }: ExamSimulatorViewProps) {
  const [cert, setCert] = useState<CertLevel>(state.profile.activeCert);
  const [passingScore, setPassingScore] = useState(state.profile.passingScorePercent);
  const [phase, setPhase] = useState<'setup' | 'running' | 'review'>('setup');

  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number[]>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [startTs, setStartTs] = useState(0);
  const [lastResult, setLastResult] = useState<ExamResultRecord | null>(null);

  useEffect(() => {
    if (phase !== 'running') return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          finishExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, answers, questions]);

  const startExam = () => {
    const pool = QUESTION_BANK.filter((q) => q.cert === cert);
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    setQuestions(shuffled);
    setAnswers({});
    setQIdx(0);
    setSecondsLeft(shuffled.length * 90);
    setStartTs(Date.now());
    setLastResult(null);
    setPhase('running');
  };

  const toggleOption = (q: ExamQuestion, optIdx: number) => {
    setAnswers((prev) => {
      const cur = prev[q.id] ?? [];
      if (q.type === 'multi') {
        const next = cur.includes(optIdx) ? cur.filter((x) => x !== optIdx) : [...cur, optIdx];
        return { ...prev, [q.id]: next };
      }
      return { ...prev, [q.id]: [optIdx] };
    });
  };

  const finishExam = () => {
    if (questions.length === 0) return;
    let correct = 0;
    const breakdown: Record<string, { total: number; correct: number }> = {};

    questions.forEach((q) => {
      const picked = [...(answers[q.id] ?? [])].sort().join(',');
      const expected = [...q.correctIndices].sort().join(',');
      const ok = picked === expected;
      if (ok) correct += 1;
      breakdown[q.domain] = breakdown[q.domain] ?? { total: 0, correct: 0 };
      breakdown[q.domain].total += 1;
      if (ok) breakdown[q.domain].correct += 1;
    });

    const scorePercent = Math.round((correct / questions.length) * 100);
    const record: ExamResultRecord = {
      id: `exam-${Date.now()}`,
      cert,
      date: Date.now(),
      totalQuestions: questions.length,
      correctCount: correct,
      scorePercent,
      passingScore,
      passed: scorePercent >= passingScore,
      durationSec: Math.max(10, Math.round((Date.now() - startTs) / 1000)),
      domainBreakdown: breakdown,
    };
    setLastResult(record);
    onSaveResult(record);
    setPhase('review');
  };

  const fmtTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  if (phase === 'setup') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Simulasi Ujian Sertifikasi</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Seluruh soal adalah latihan orisinal berdasarkan kompetensi blueprint publik — bukan soal ujian resmi rahasia.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(['CCNA', 'CCNP_ENCOR', 'CCNP_ENARSI', 'CCIE'] as CertLevel[]).map((c) => {
              const count = QUESTION_BANK.filter((q) => q.cert === c).length;
              const active = cert === c;
              return (
                <button
                  key={c}
                  onClick={() => setCert(c)}
                  className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                    active
                      ? 'border-sky-500 bg-sky-500/10'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {CERT_METADATA[c].code}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                    {count} soal orisinal · {Math.round(count * 1.5)} menit
                  </div>
                </button>
              );
            })}
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <label className="font-medium text-slate-700 dark:text-slate-300">Batas Nilai Lulus (Dapat Dikonfigurasi)</label>
              <span className="font-mono font-semibold text-sky-600 dark:text-sky-400 tabular-nums">{passingScore}%</span>
            </div>
            <input
              type="range"
              min={60}
              max={95}
              step={5}
              value={passingScore}
              onChange={(e) => setPassingScore(Number(e.target.value))}
              className="w-full accent-sky-500"
            />
          </div>

          <button
            onClick={startExam}
            className="px-6 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Mulai Ujian {CERT_METADATA[cert].shortName}
          </button>
        </section>

        <aside className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Riwayat Ujian Terakhir</h3>
          {state.examHistory.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Belum ada riwayat ujian. Selesaikan simulasi pertama untuk melihat analisis kelemahan per domain.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-80 overflow-y-auto">
              {state.examHistory.slice(0, 8).map((r) => (
                <div
                  key={r.id}
                  className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-slate-100">
                      {CERT_METADATA[r.cert].shortName} · {r.correctCount}/{r.totalQuestions} benar
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {new Date(r.date).toLocaleDateString('id-ID')} · Target {r.passingScore}%
                    </div>
                  </div>
                  <span className={`font-mono font-semibold tabular-nums ${r.passed ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {r.scorePercent}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    );
  }

  if (phase === 'running') {
    const q = questions[qIdx];
    const picked = answers[q.id] ?? [];
    return (
      <section className="max-w-3xl mx-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-6">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {CERT_METADATA[cert].code} · Soal {qIdx + 1} dari {questions.length} · {q.domain}
          </div>
          <div className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold tabular-nums text-sky-600 dark:text-sky-400">
            <Clock className="w-4 h-4" />
            <span>{fmtTime(secondsLeft)}</span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="text-xs font-medium text-amber-600 dark:text-amber-400">
            {q.type === 'multi' ? 'Pilih lebih dari satu jawaban yang benar.' : 'Pilih satu jawaban terbaik.'}
          </div>
          <h2 className="text-base font-medium text-slate-900 dark:text-slate-100 leading-relaxed">{q.prompt}</h2>
          {q.cliSnippet && (
            <pre className="p-4 rounded-lg bg-[#070D19] border border-slate-800 text-emerald-300 font-mono text-xs overflow-x-auto">
              {q.cliSnippet}
            </pre>
          )}
          <div className="space-y-2.5">
            {q.options.map((opt, idx) => {
              const selected = picked.includes(idx);
              return (
                <button
                  key={idx}
                  onClick={() => toggleOption(q, idx)}
                  className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors cursor-pointer ${
                    selected
                      ? 'border-sky-500 bg-sky-500/10 text-slate-900 dark:text-slate-100 font-medium'
                      : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <button
            onClick={() => setQIdx((i) => Math.max(0, i - 1))}
            disabled={qIdx === 0}
            className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium disabled:opacity-40 cursor-pointer"
          >
            Sebelumnya
          </button>
          {qIdx < questions.length - 1 ? (
            <button
              onClick={() => setQIdx((i) => i + 1)}
              className="px-5 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-white text-xs font-semibold cursor-pointer"
            >
              Berikutnya
            </button>
          ) : (
            <button
              onClick={finishExam}
              className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
            >
              Selesaikan & Nilai Ujian
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {lastResult && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <Award className={`w-9 h-9 shrink-0 ${lastResult.passed ? 'text-emerald-500' : 'text-amber-500'}`} />
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Hasil Simulasi {CERT_METADATA[lastResult.cert].code} (Internal Estimate)
              </div>
              <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
                {lastResult.scorePercent}% · {lastResult.passed ? 'LULUS TARGET' : 'BELUM CAPAI TARGET'}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                {lastResult.correctCount} benar dari {lastResult.totalQuestions} soal · Target lulus {lastResult.passingScore}%
              </div>
            </div>
          </div>
          <button
            onClick={() => setPhase('setup')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Kembali ke Ujian</span>
          </button>
        </section>
      )}

      <section className="space-y-4">
        {questions.map((q, idx) => {
          const picked = [...(answers[q.id] ?? [])].sort().join(',');
          const expected = [...q.correctIndices].sort().join(',');
          const ok = picked === expected;
          return (
            <div key={q.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-2.5 text-xs">
              <div className="flex items-center gap-2 font-semibold">
                {ok ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <XCircle className="w-4 h-4 text-rose-500" />}
                <span>Soal {idx + 1} · {q.domain} · {ok ? 'Benar' : 'Perlu Review'}</span>
              </div>
              <p className="text-sm text-slate-900 dark:text-slate-100">{q.prompt}</p>
              <div className="text-slate-600 dark:text-slate-400">
                Jawaban benar:{' '}
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  {q.correctIndices.map((i) => q.options[i]).join(' ; ')}
                </span>
              </div>
              <p className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 leading-relaxed">
                {q.explanation}
              </p>
            </div>
          );
        })}
      </section>
    </div>
  );
}
