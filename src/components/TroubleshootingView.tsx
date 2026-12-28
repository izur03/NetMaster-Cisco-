import { useState } from 'react';
import { CheckCircle2, ShieldAlert, Terminal, XCircle } from 'lucide-react';
import { TROUBLESHOOT_TICKETS } from '../data/labs';
import { AppState, DomainCategory } from '../types';
import { TopologyDiagram } from './TopologyDiagram';

interface TroubleshootingViewProps {
  state: AppState;
  onSolveTicket: (ticketId: string, score: number, domain: DomainCategory) => void;
}

export function TroubleshootingView({ state, onSolveTicket }: TroubleshootingViewProps) {
  const [ticketId, setTicketId] = useState(TROUBLESHOOT_TICKETS[0].id);
  const ticket = TROUBLESHOOT_TICKETS.find((t) => t.id === ticketId) ?? TROUBLESHOOT_TICKETS[0];

  const [ranCmds, setRanCmds] = useState<string[]>([]);
  const [rootChoice, setRootChoice] = useState<number | null>(null);
  const [fixInput, setFixInput] = useState('');
  const [result, setResult] = useState<null | { passed: boolean; score: number; msg: string }>(null);

  const selectTicket = (id: string) => {
    setTicketId(id);
    setRanCmds([]);
    setRootChoice(null);
    setFixInput('');
    setResult(null);
  };

  const runDiagnostic = (cmd: string) => {
    if (!ranCmds.includes(cmd)) setRanCmds((prev) => [...prev, cmd]);
  };

  const verifyFix = () => {
    const rootOk = rootChoice === ticket.correctRootCauseIndex;
    const lowerFix = fixInput.toLowerCase();
    const fixOk = ticket.fixValidator.some((token) => lowerFix.includes(token.toLowerCase()));
    const cmdBonus = ranCmds.length > 0 ? 20 : 0;
    const score = (rootOk ? 40 : 0) + (fixOk ? 40 : 0) + cmdBonus;
    const passed = rootOk && fixOk;

    if (passed) {
      onSolveTicket(ticket.id, score, ticket.domain);
    }

    setResult({
      passed,
      score,
      msg: passed
        ? `Perbaikan terverifikasi! Skor diagnosis: ${score}/100.`
        : !rootOk
          ? 'Diagnosis root cause belum tepat. Periksa kembali output perintah diagnostik.'
          : `Root cause tepat, namun perintah perbaikan belum cocok. Contoh solusi: ${ticket.fixCommands.join(' ; ')}`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {TROUBLESHOOT_TICKETS.map((tk) => {
          const solved = state.completedTickets[tk.id];
          const active = tk.id === ticket.id;
          return (
            <button
              key={tk.id}
              onClick={() => selectTicket(tk.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-sky-500 border-sky-500 text-white'
                  : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-sky-500/60'
              }`}
            >
              {tk.cert} · {tk.title} {solved ? `(${solved.score})` : ''}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-7 space-y-5">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-amber-600 dark:text-amber-400 inline-flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4" />
                Severity {ticket.severity} · {ticket.domain} · {ticket.cert}
              </span>
            </div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{ticket.title}</h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{ticket.symptom}</p>
            <div className="text-xs font-mono text-slate-500 dark:text-slate-400">{ticket.topologySummary}</div>
          </div>

          <TopologyDiagram
            title="Topologi Tiket Gangguan"
            nodes={ticket.nodes}
            links={ticket.links}
            height={220}
          />

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <Terminal className="w-4 h-4 text-sky-500" />
              <span>1. Jalankan Perintah Pemeriksaan (Simulasi)</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {ticket.diagnosticCommands.map((dc) => {
                const ran = ranCmds.includes(dc.cmd);
                return (
                  <button
                    key={dc.cmd}
                    onClick={() => runDiagnostic(dc.cmd)}
                    className={`px-3 py-1.5 rounded-md font-mono text-xs border transition-colors cursor-pointer ${
                      ran
                        ? 'bg-sky-500/15 border-sky-500/40 text-sky-700 dark:text-sky-300'
                        : 'bg-slate-50 dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-sky-500'
                    }`}
                  >
                    {dc.cmd}
                  </button>
                );
              })}
            </div>

            {ranCmds.length > 0 && (
              <div className="space-y-3">
                {ranCmds.map((cmd) => {
                  const dc = ticket.diagnosticCommands.find((d) => d.cmd === cmd)!;
                  return (
                    <div key={cmd} className="rounded-lg bg-[#070D19] border border-slate-800 p-3.5 font-mono text-xs space-y-1.5">
                      <div className="text-sky-400 font-semibold">[Simulated Output] # {cmd}</div>
                      <pre className="text-emerald-300 whitespace-pre-wrap">{dc.output}</pre>
                      {dc.clue && <div className="text-amber-300/90 text-[11px] font-sans">Petunjuk: {dc.clue}</div>}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        <aside className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-5">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">2. Tentukan Root Cause</h3>
            <div className="space-y-2">
              {ticket.rootCauseOptions.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => setRootChoice(idx)}
                  className={`w-full text-left p-3 rounded-lg border text-xs leading-relaxed transition-colors cursor-pointer ${
                    rootChoice === idx
                      ? 'border-sky-500 bg-sky-500/10 text-slate-900 dark:text-slate-100 font-medium'
                      : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 pt-4 border-t border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">3. Masukkan Perintah Perbaikan CLI</h3>
            <textarea
              rows={3}
              value={fixInput}
              onChange={(e) => setFixInput(e.target.value)}
              placeholder={`Contoh: ${ticket.fixCommands[ticket.fixCommands.length - 1]}`}
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono text-xs focus:outline-none focus:border-sky-500"
            />
          </div>

          <button
            onClick={verifyFix}
            disabled={rootChoice === null}
            className="w-full py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Terapkan & Verifikasi Perbaikan
          </button>

          {result && (
            <div
              className={`p-4 rounded-lg border text-xs space-y-2.5 ${
                result.passed
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300'
              }`}
            >
              <div className="flex items-center gap-2 font-semibold">
                {result.passed ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                <span>{result.msg}</span>
              </div>
              {result.passed && (
                <>
                  <pre className="p-3 rounded-md bg-[#070D19] text-emerald-300 font-mono text-[11px] overflow-x-auto whitespace-pre-wrap">
                    {ticket.verificationOutput}
                  </pre>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{ticket.explanation}</p>
                </>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
