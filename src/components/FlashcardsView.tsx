import { useMemo, useState } from 'react';
import { RotateCw } from 'lucide-react';
import { CERT_METADATA } from '../data/curriculum';
import { FLASHCARDS } from '../data/questions';
import { AppState, CertLevel } from '../types';

interface FlashcardsViewProps {
  state: AppState;
  onReviewCard: (cardId: string, quality: 1 | 3 | 4 | 5) => void;
}

export function FlashcardsView({ state, onReviewCard }: FlashcardsViewProps) {
  const [certFilter, setCertFilter] = useState<'ALL' | CertLevel>('ALL');
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const cards = useMemo(
    () => FLASHCARDS.filter((c) => certFilter === 'ALL' || c.cert === certFilter),
    [certFilter]
  );

  const dueCount = cards.filter((c) => {
    const rec = state.srsCards[c.id];
    return !rec || rec.nextReviewAt <= Date.now();
  }).length;

  const card = cards[idx % Math.max(1, cards.length)] ?? FLASHCARDS[0];
  const srs = state.srsCards[card.id];

  const handleRate = (quality: 1 | 3 | 4 | 5) => {
    onReviewCard(card.id, quality);
    setFlipped(false);
    setIdx((prev) => (prev + 1) % cards.length);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(['ALL', 'CCNA', 'CCNP_ENCOR', 'CCNP_ENARSI', 'CCIE'] as const).map((f) => (
            <button
              key={f}
              onClick={() => {
                setCertFilter(f);
                setIdx(0);
                setFlipped(false);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                certFilter === f
                  ? 'bg-sky-500 text-white'
                  : 'bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {f === 'ALL' ? 'Semua' : CERT_METADATA[f].shortName}
            </button>
          ))}
        </div>
        <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
          Perlu Review: {dueCount}/{cards.length}
        </span>
      </div>

      <button
        onClick={() => setFlipped((f) => !f)}
        className="w-full text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-8 min-h-[260px] flex flex-col justify-between transition-colors hover:border-sky-500/60 cursor-pointer"
      >
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>
            {CERT_METADATA[card.cert].shortName} · {card.domain}
          </span>
          <span className="inline-flex items-center gap-1">
            <RotateCw className="w-3.5 h-3.5" />
            <span>{flipped ? 'Jawaban' : 'Klik untuk Balik'}</span>
          </span>
        </div>

        <div className="py-6 space-y-4">
          {!flipped ? (
            <h2 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-100 leading-snug">
              {card.front}
            </h2>
          ) : (
            <>
              <p className="text-sm sm:text-base text-slate-800 dark:text-slate-200 leading-relaxed">
                {card.back}
              </p>
              {card.commandExample && (
                <pre className="p-3 rounded-lg bg-[#070D19] text-emerald-300 font-mono text-xs overflow-x-auto">
                  {card.commandExample}
                </pre>
              )}
            </>
          )}
        </div>

        <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
          Kartu {(idx % cards.length) + 1}/{cards.length}
          {srs ? ` · Interval saat ini: ${srs.intervalDays} hari` : ' · Kartu baru'}
        </div>
      </button>

      {flipped && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { q: 1 as const, label: 'Ulangi', hint: '1 hari', cls: 'border-rose-500/40 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10' },
            { q: 3 as const, label: 'Sulit', hint: 'Pendek', cls: 'border-amber-500/40 text-amber-600 dark:text-amber-400 hover:bg-amber-500/10' },
            { q: 4 as const, label: 'Baik', hint: 'Normal', cls: 'border-sky-500/40 text-sky-600 dark:text-sky-400 hover:bg-sky-500/10' },
            { q: 5 as const, label: 'Mudah', hint: 'Panjang', cls: 'border-emerald-500/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10' },
          ].map((btn) => (
            <button
              key={btn.q}
              onClick={() => handleRate(btn.q)}
              className={`py-2.5 px-3 rounded-lg border bg-white dark:bg-[#111827] text-xs font-semibold transition-colors cursor-pointer ${btn.cls}`}
            >
              <div>{btn.label}</div>
              <div className="text-[10px] font-normal opacity-75 mt-0.5">{btn.hint}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
