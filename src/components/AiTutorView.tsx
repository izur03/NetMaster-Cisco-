import { FormEvent, useEffect, useRef, useState } from 'react';
import { Loader2, Send, Sparkles, Trash2 } from 'lucide-react';
import { CERT_METADATA } from '../data/curriculum';
import { AppState, CertLevel, TutorMessage } from '../types';

interface AiTutorViewProps {
  state: AppState;
  initialDraft?: string | null;
  onConsumeDraft?: () => void;
  onAppendMessages: (msgs: TutorMessage[]) => void;
  onClearHistory: () => void;
}

const MODES = [
  { id: 'general', label: 'Konsep & Konfigurasi' },
  { id: 'cli_review', label: 'Analisis CLI / Output' },
  { id: 'troubleshoot', label: 'Troubleshooting' },
  { id: 'quiz', label: 'Buat Soal Latihan' },
  { id: 'design', label: 'Desain Enterprise' },
  { id: 'study_plan', label: 'Rencana Belajar' },
];

const QUICK_PROMPTS = [
  'Bandingkan OSPF, EIGRP, dan BGP beserta skenario penggunaan terbaiknya di jaringan enterprise.',
  'Analisis output ini baris demi baris: Neighbor 2.2.2.2 stuck EXSTART/DR pada GigabitEthernet0/1.',
  'Buatkan contoh konfigurasi mutual redistribution OSPF ↔ EIGRP dengan route-tag anti-loop.',
  'Berikan 2 soal latihan orisinal ENARSI 300-410 tentang BGP Path Selection lengkap dengan pembahasan.',
];

function FormattedMessage({ text }: { text: string }) {
  const parts = text.split(/(```[\s\S]*?```)/g);
  return (
    <div className="space-y-2.5 text-sm leading-relaxed">
      {parts.map((part, idx) => {
        if (part.startsWith('```') && part.endsWith('```')) {
          const clean = part.replace(/^```[a-zA-Z0-9_-]*\n?/, '').replace(/```$/, '');
          return (
            <pre
              key={idx}
              className="p-3.5 rounded-lg bg-[#070D19] border border-slate-800 text-emerald-300 font-mono text-xs overflow-x-auto whitespace-pre"
            >
              {clean}
            </pre>
          );
        }
        return (
          <div key={idx} className="whitespace-pre-wrap break-words">
            {part}
          </div>
        );
      })}
    </div>
  );
}

export function AiTutorView({
  state,
  initialDraft,
  onConsumeDraft,
  onAppendMessages,
  onClearHistory,
}: AiTutorViewProps) {
  const [mode, setMode] = useState('general');
  const [level, setLevel] = useState<CertLevel>(state.profile.activeCert);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialDraft) {
      setInput(initialDraft);
      onConsumeDraft?.();
    }
  }, [initialDraft, onConsumeDraft]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [state.tutorHistory, loading]);

  const sendMessage = async (rawText: string) => {
    const content = rawText.trim();
    if (!content || loading) return;

    setError(null);
    const userMsg: TutorMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content,
      timestamp: Date.now(),
    };
    onAppendMessages([userMsg]);
    setInput('');
    setLoading(true);

    try {
      const historyPayload = state.tutorHistory.slice(-10).map((m) => ({
        role: m.role,
        content: m.content,
      }));
      const resp = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: content,
          mode,
          level: CERT_METADATA[level].code,
          history: historyPayload,
        }),
      });
      const data = (await resp.json()) as { reply?: string; error?: string };
      if (!resp.ok || !data.reply) {
        throw new Error(data.error || 'Gagal mendapatkan jawaban dari AI Network Tutor.');
      }
      onAppendMessages([
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: data.reply,
          timestamp: Date.now(),
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi gangguan jaringan saat menghubungi server.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] flex flex-col min-h-[600px] overflow-hidden">
      {/* Toolbar */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100 mr-2">
            <Sparkles className="w-4 h-4 text-sky-500" />
            <span>AI Network Tutor</span>
          </div>
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value as CertLevel)}
            className="px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"
          >
            {(['CCNA', 'CCNP_ENCOR', 'CCNP_ENARSI', 'CCIE'] as CertLevel[]).map((c) => (
              <option key={c} value={c}>
                {CERT_METADATA[c].shortName}
              </option>
            ))}
          </select>
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value)}
            className="px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"
          >
            {MODES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={onClearHistory}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs text-slate-500 hover:text-rose-500 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Hapus Chat</span>
        </button>
      </div>

      {/* Chat Transcript */}
      <div ref={scrollRef} className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4 max-h-[460px]">
        {state.tutorHistory.length === 0 ? (
          <div className="space-y-4 max-w-2xl">
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Tanyakan konsep CCNA/CCNP/CCIE, tempelkan konfigurasi IOS/IOS-XE atau output perintah <span className="font-mono text-sky-500">show</span> untuk dianalisis baris demi baris, atau minta soal latihan orisinal.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  onClick={() => sendMessage(q)}
                  className="text-left p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-sky-500/60 text-xs text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          state.tutorHistory.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[90%] sm:max-w-[82%] rounded-xl px-4 py-3 ${
                  msg.role === 'user'
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-900/90 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="text-[10px] opacity-70 mb-1">
                  {msg.role === 'user' ? 'Anda' : 'Instruktur AI NetMaster'}
                </div>
                <FormattedMessage text={msg.content} />
              </div>
            </div>
          ))
        )}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Loader2 className="w-4 h-4 animate-spin text-sky-500" />
            <span>Instruktur sedang menyusun analisis teknis...</span>
          </div>
        )}

        {error && (
          <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-600 dark:text-rose-400">
            {error}
          </div>
        )}
      </div>

      {/* Composer */}
      <form onSubmit={handleSubmit} className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-end gap-3">
        <textarea
          rows={2}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              sendMessage(input);
            }
          }}
          placeholder="Tulis pertanyaan jaringan atau tempelkan output CLI show..."
          className="flex-1 resize-none px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:border-sky-500"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-white text-sm font-semibold cursor-pointer shrink-0"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">Kirim</span>
        </button>
      </form>
    </div>
  );
}
