import { FormEvent, KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Circle,
  Clock,
  Copy,
  Download,
  GraduationCap,
  Info,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Terminal,
  Trophy,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { CERT_METADATA } from '../data/curriculum';
import { ENTERPRISE_LABS } from '../data/enterpriseLabs';
import { AppState, CertLevel, EnterpriseLabScenario, LabAttemptRecord, LabDeviceSpec, NavSection } from '../types';

type LabMode = 'learning' | 'exam';
type LabSubTab = 'tasks' | 'ip' | 'requirements' | 'fault' | 'configs';

interface DeviceRuntime {
  promptMode: 'user' | 'priv' | 'config' | 'config-sub';
  subPrompt: string;
  configLines: string[];
  execHistory: string[];
  terminal: { kind: 'cmd' | 'out' | 'err' | 'sys'; text: string }[];
}

interface EnterpriseLabViewProps {
  state: AppState;
  initialScenarioId?: string | null;
  onConsumeInitialScenario?: () => void;
  onSaveAttempt: (attempt: LabAttemptRecord) => void;
  onAskTutor: (prompt: string) => void;
  onNavigate: (section: NavSection) => void;
}

const NODE_META: Record<LabDeviceSpec['type'], { tag: string; fill: string }> = {
  router: { tag: 'RTR', fill: '#0284c7' },
  l2switch: { tag: 'L2SW', fill: '#0f766e' },
  l3switch: { tag: 'L3SW', fill: '#0369a1' },
  pc: { tag: 'PC', fill: '#475569' },
  server: { tag: 'SRV', fill: '#334155' },
  firewall: { tag: 'FW', fill: '#b45309' },
  cloud: { tag: 'WAN', fill: '#4f46e5' },
  ap: { tag: 'AP', fill: '#0d9488' },
};

function initDeviceStates(scenario: EnterpriseLabScenario): Record<string, DeviceRuntime> {
  const map: Record<string, DeviceRuntime> = {};
  scenario.devices.forEach((d) => {
    map[d.id] = {
      promptMode: 'user',
      subPrompt: '',
      configLines: [...d.initialConfig],
      execHistory: [],
      terminal: [
        { kind: 'sys', text: `Terhubung ke ${d.name} (${d.platform}) — NetMaster Simulation Engine` },
        { kind: 'sys', text: 'Ketik "enable", "configure terminal", atau tempel beberapa baris konfigurasi. Ketik "?" untuk bantuan.' },
      ],
    };
  });
  return map;
}

function getPrompt(name: string, rt: DeviceRuntime): string {
  if (rt.promptMode === 'user') return `${name}>`;
  if (rt.promptMode === 'priv') return `${name}#`;
  if (rt.promptMode === 'config') return `${name}(config)#`;
  return `${name}(${rt.subPrompt})#`;
}

function fmtSeconds(s: number): string {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export function EnterpriseLabView({
  state,
  initialScenarioId,
  onConsumeInitialScenario,
  onSaveAttempt,
  onAskTutor,
  onNavigate,
}: EnterpriseLabViewProps) {
  const [certFilter, setCertFilter] = useState<'ALL' | CertLevel>('ALL');
  const [search, setSearch] = useState('');
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);
  const [mode, setMode] = useState<LabMode>('learning');

  const [devStates, setDevStates] = useState<Record<string, DeviceRuntime>>({});
  const [selectedDevId, setSelectedDevId] = useState<string>('');
  const [faultActive, setFaultActive] = useState(false);
  const [subTab, setSubTab] = useState<LabSubTab>('tasks');
  const [zoom, setZoom] = useState(1);
  const [showExternal, setShowExternal] = useState(false);
  const [showSolutionId, setShowSolutionId] = useState<string | null>(null);
  const [cliInput, setCliInput] = useState('');
  const [cmdHist, setCmdHist] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const [timerSec, setTimerSec] = useState(0);
  const [startTs, setStartTs] = useState(0);
  const [submittedResult, setSubmittedResult] = useState<LabAttemptRecord | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const termRef = useRef<HTMLDivElement>(null);

  const scenario = useMemo(
    () => ENTERPRISE_LABS.find((s) => s.id === activeScenarioId) ?? null,
    [activeScenarioId]
  );

  const launchScenario = (sc: EnterpriseLabScenario, targetMode: LabMode) => {
    setActiveScenarioId(sc.id);
    setMode(targetMode);
    setDevStates(initDeviceStates(sc));
    setSelectedDevId(sc.devices[0].id);
    setFaultActive(targetMode === 'exam' && sc.number === 15);
    setSubTab('tasks');
    setShowSolutionId(null);
    setSubmittedResult(null);
    setCliInput('');
    setStartTs(Date.now());
    setTimerSec(sc.durationMinExam * 60);
    setShowExternal(false);
    window.scrollTo({ top: 0 });
  };

  useEffect(() => {
    if (initialScenarioId) {
      const target = ENTERPRISE_LABS.find((s) => s.id === initialScenarioId);
      if (target) launchScenario(target, 'learning');
      onConsumeInitialScenario?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialScenarioId]);

  useEffect(() => {
    termRef.current?.scrollTo({ top: termRef.current.scrollHeight });
  }, [devStates, selectedDevId]);

  useEffect(() => {
    if (!scenario || mode !== 'exam' || submittedResult) return;
    const id = window.setInterval(() => {
      setTimerSec((prev) => {
        if (prev <= 1) {
          handleSubmitLab();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scenario, mode, submittedResult, devStates, faultActive]);

  const evaluateScenario = (sc: EnterpriseLabScenario, states: Record<string, DeviceRuntime>, isFaulted: boolean) => {
    const taskResults = sc.tasks.map((task) => {
      const rt = states[task.deviceId];
      if (!rt) return { task, passed: false };
      const haystack =
        task.matchType === 'config'
          ? rt.configLines.join('\n').toLowerCase()
          : rt.execHistory.join('\n').toLowerCase();
      const passed = task.requiredPatterns.every((pat) => haystack.includes(pat.toLowerCase()));
      return { task, passed };
    });

    const faultRt = states[sc.fault.affectedDeviceId];
    const faultConfigText = faultRt ? faultRt.configLines.join('\n').toLowerCase() : '';
    const faultRecovered =
      !isFaulted ||
      sc.fault.recoveryPatterns.every((pat) => faultConfigText.includes(pat.toLowerCase()));

    const maxScore = sc.tasks.reduce((sum, t) => sum + t.points, 0);
    const earned = taskResults.reduce((sum, r) => sum + (r.passed ? r.task.points : 0), 0);
    const tasksPassed = taskResults.filter((r) => r.passed).length;

    return { taskResults, maxScore, earned, percent: maxScore ? Math.round((earned / maxScore) * 100) : 0, tasksPassed, faultRecovered };
  };

  const handleSubmitLab = () => {
    if (!scenario) return;
    const evalRes = evaluateScenario(scenario, devStates, faultActive);
    const attempt: LabAttemptRecord = {
      scenarioId: scenario.id,
      mode,
      score: evalRes.earned,
      maxScore: evalRes.maxScore,
      percent: evalRes.percent,
      faultResolved: evalRes.faultRecovered,
      tasksPassed: evalRes.tasksPassed,
      totalTasks: scenario.tasks.length,
      durationSec: Math.max(5, Math.round((Date.now() - startTs) / 1000)),
      completedAt: Date.now(),
    };
    setSubmittedResult(attempt);
    onSaveAttempt(attempt);
  };

  const executeCliOnSelected = (rawText: string) => {
    if (!scenario) return;
    const devSpec = scenario.devices.find((d) => d.id === selectedDevId);
    if (!devSpec) return;

    const linesToRun = rawText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (linesToRun.length === 0) return;

    setDevStates((prev) => {
      const cur = prev[devSpec.id];
      if (!cur) return prev;
      let rt: DeviceRuntime = {
        ...cur,
        configLines: [...cur.configLines],
        execHistory: [...cur.execHistory],
        terminal: [...cur.terminal],
      };

      const isFaultTarget = faultActive && devSpec.id === scenario.fault.affectedDeviceId;

      const evalTasksNow = () => {
        const tempStates = { ...prev, [devSpec.id]: rt };
        return evaluateScenario(scenario, tempStates, faultActive);
      };

      for (const raw of linesToRun) {
        const prompt = getPrompt(devSpec.name, rt);
        rt.terminal.push({ kind: 'cmd', text: `${prompt} ${raw}` });
        const lower = raw.toLowerCase();
        rt.execHistory.push(lower);

        if (lower === '?') {
          rt.terminal.push({
            kind: 'out',
            text: 'Perintah umum: enable · configure terminal · end · exit · show running-config\nPerintah verifikasi lab ini:\n' +
              Object.keys({ ...devSpec.simulatedShowBase, ...(devSpec.simulatedShowPostFix ?? {}) })
                .map((c) => `  ${c}`)
                .join('\n'),
          });
        } else if (lower === 'enable' || lower === 'en') {
          rt.promptMode = 'priv';
          rt.subPrompt = '';
        } else if (lower === 'configure terminal' || lower === 'conf t') {
          if (rt.promptMode === 'user') rt.promptMode = 'priv';
          rt.promptMode = 'config';
          rt.subPrompt = '';
        } else if (lower === 'end') {
          rt.promptMode = 'priv';
          rt.subPrompt = '';
        } else if (lower === 'exit') {
          if (rt.promptMode === 'config-sub') rt.promptMode = 'config';
          else if (rt.promptMode === 'config') rt.promptMode = 'priv';
          else rt.promptMode = 'user';
          rt.subPrompt = '';
        } else if (lower === 'show running-config' || lower === 'sh run') {
          rt.terminal.push({
            kind: 'out',
            text: `[Simulated Output — Running Config ${devSpec.name}]\n` + rt.configLines.join('\n') + '\nend',
          });
        } else if (lower.startsWith('show ') || lower.startsWith('sh ') || lower.startsWith('ping ') || lower.startsWith('traceroute ')) {
          const allShowKeys = {
            ...devSpec.simulatedShowBase,
            ...(devSpec.simulatedShowPostFix ?? {}),
          };
          const matchedKey = Object.keys(allShowKeys).find(
            (k) => lower === k.toLowerCase() || lower.startsWith(k.toLowerCase()) || k.toLowerCase().includes(lower.replace(/^sh /, 'show '))
          );
          const evalNow = evalTasksNow();
          const faultStillPresent = isFaultTarget && !evalNow.faultRecovered;
          const allDevTasksDone = evalNow.taskResults
            .filter((r) => r.task.deviceId === devSpec.id && r.task.matchType === 'config')
            .every((r) => r.passed);

          if (faultStillPresent && matchedKey && scenario.fault.faultyShowOverride[matchedKey]) {
            rt.terminal.push({
              kind: 'err',
              text: `[Simulated Output — FAULT ACTIVE]\n${scenario.fault.faultyShowOverride[matchedKey]}`,
            });
          } else if (matchedKey) {
            const output =
              allDevTasksDone && devSpec.simulatedShowPostFix?.[matchedKey]
                ? devSpec.simulatedShowPostFix[matchedKey]
                : devSpec.simulatedShowBase[matchedKey];
            rt.terminal.push({ kind: 'out', text: `[Simulated Output]\n${output}` });
          } else {
            rt.terminal.push({
              kind: 'out',
              text: `[Simulated Output] Perintah "${raw}" dicatat. Gunakan "?" untuk melihat daftar perintah show spesifik lab ini.`,
            });
          }
        } else {
          // Configuration line handling
          if (rt.promptMode === 'user' || rt.promptMode === 'priv') {
            rt.terminal.push({
              kind: 'err',
              text: '% Masuk ke mode konfigurasi dengan "configure terminal" sebelum memasukkan perintah konfigurasi.',
            });
          } else {
            if (lower.startsWith('interface ') || lower.startsWith('int ')) {
              rt.promptMode = 'config-sub';
              rt.subPrompt = 'config-if';
            } else if (lower.startsWith('router ')) {
              rt.promptMode = 'config-sub';
              rt.subPrompt = 'config-router';
            } else if (lower.startsWith('route-map ')) {
              rt.promptMode = 'config-sub';
              rt.subPrompt = 'config-route-map';
            } else if (lower.startsWith('vrf definition ')) {
              rt.promptMode = 'config-sub';
              rt.subPrompt = 'config-vrf';
            } else if (lower.startsWith('spanning-tree mst configuration')) {
              rt.promptMode = 'config-sub';
              rt.subPrompt = 'config-mst';
            }
            const prefix = rt.promptMode === 'config-sub' ? ' ' : '';
            rt.configLines.push(prefix + raw);
            rt.terminal.push({ kind: 'out', text: `[Applied] ${raw}` });
          }
        }
      }

      return { ...prev, [devSpec.id]: rt };
    });

    setCmdHist((prev) => [rawText, ...prev].slice(0, 30));
    setHistIdx(-1);
  };

  const toggleFaultInjection = () => {
    if (!scenario) return;
    const nextState = !faultActive;
    setFaultActive(nextState);
    const targetId = scenario.fault.affectedDeviceId;
    setDevStates((prev) => {
      const cur = prev[targetId];
      if (!cur) return prev;
      return {
        ...prev,
        [targetId]: {
          ...cur,
          configLines: nextState
            ? [...cur.configLines, `! FAULT: ${scenario.fault.injectedCommand}`]
            : cur.configLines.filter((l) => !l.includes('FAULT:')),
          terminal: [
            ...cur.terminal,
            {
              kind: nextState ? 'err' : 'sys',
              text: nextState
                ? `[FAULT INJECTED] ${scenario.fault.title} — ${scenario.fault.symptom}`
                : `[FAULT CLEARED] Gangguan simulasi dinonaktifkan.`,
            },
          ],
        },
      };
    });
    setSelectedDevId(targetId);
    setSubTab('fault');
  };

  const downloadLabBundle = () => {
    if (!scenario) return;
    const bundle = {
      scenario: scenario.title,
      certification: CERT_METADATA[scenario.cert].code,
      exportedAt: new Date().toISOString(),
      externalPlatformNotes: scenario.externalNotes,
      addressingTable: scenario.addressingTable,
      devices: scenario.devices.map((d) => ({
        name: d.name,
        platform: d.platform,
        role: d.role,
        startupConfig: d.initialConfig,
        currentSimulatedConfig: devStates[d.id]?.configLines ?? d.initialConfig,
      })),
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${scenario.id}-lab-bundle.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const applySolutionCommands = (deviceId: string, cmds: string[]) => {
    setSelectedDevId(deviceId);
    setTimeout(() => {
      executeCliOnSelected(cmds.join('\n'));
    }, 10);
  };

  // ==================== CATALOG VIEW ====================
  if (!scenario) {
    const filtered = ENTERPRISE_LABS.filter((sc) => {
      const okCert = certFilter === 'ALL' || sc.cert === certFilter;
      const okSearch =
        !search.trim() ||
        sc.title.toLowerCase().includes(search.toLowerCase()) ||
        sc.category.toLowerCase().includes(search.toLowerCase());
      return okCert && okSearch;
    });

    const completedCount = ENTERPRISE_LABS.filter((s) => (state.labAttempts[s.id]?.percent ?? 0) >= 70).length;

    return (
      <div className="space-y-6">
        {/* Hero Header */}
        <section className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900">
          <img
            src="/src/assets/images/topology_lab_desk_1798453542435.jpg"
            alt="Meja kerja lab network engineer"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1120] via-[#0B1120]/90 to-[#0B1120]/50" />
          <div className="relative p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-2.5">
              <div className="text-xs font-medium text-sky-400">
                15 Skenario Enterprise & CCIE Lab · Learning Mode & Exam Mode
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
                Enterprise Network Lab Workbench
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed max-w-xl">
                Latihan mendekati pengalaman kerja nyata Network Engineer: topologi interaktif, tabel IP lengkap, konsol CLI per-perangkat, fault injection, penilaian otomatis, serta ekspor bundle ke GNS3, EVE-NG, dan Cisco CML.
              </p>
            </div>
            <div className="text-left lg:text-right shrink-0">
              <div className="text-3xl font-bold text-white tabular-nums">
                {completedCount}/{ENTERPRISE_LABS.length}
              </div>
              <div className="text-xs text-slate-300">Skenario Lulus Target (≥70%)</div>
            </div>
          </div>
        </section>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(['ALL', 'CCNA', 'CCNP_ENCOR', 'CCNP_ENARSI', 'CCIE'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setCertFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  certFilter === f
                    ? 'bg-sky-500 text-white'
                    : 'bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-sky-500/60'
                }`}
              >
                {f === 'ALL' ? 'Semua (15)' : CERT_METADATA[f].shortName}
              </button>
            ))}
          </div>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari skenario (mis. BGP, VRF, OSPF)..."
            className="sm:w-72 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] text-xs focus:outline-none focus:border-sky-500"
          />
        </div>

        {/* 15 Scenario Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((sc) => {
            const best = state.labAttempts[sc.id];
            return (
              <article
                key={sc.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 flex flex-col justify-between gap-4 hover:border-sky-500/50 transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="font-mono">
                      Lab {String(sc.number).padStart(2, '0')} · {CERT_METADATA[sc.cert].shortName} · {sc.difficulty}
                    </span>
                    {best && (
                      <span className={`font-mono font-semibold tabular-nums ${best.percent >= 70 ? 'text-emerald-500' : 'text-amber-500'}`}>
                        Skor {best.percent}%
                      </span>
                    )}
                  </div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                    {sc.title}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {sc.summary}
                  </p>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {sc.devices.length} perangkat · {sc.tasks.length} tugas · Exam {sc.durationMinExam} mnt
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <button
                    onClick={() => launchScenario(sc, 'learning')}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-white text-xs font-semibold cursor-pointer transition-colors"
                  >
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>Learning</span>
                  </button>
                  <button
                    onClick={() => launchScenario(sc, 'exam')}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:border-amber-500 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer transition-colors"
                  >
                    <Clock className="w-3.5 h-3.5 text-amber-500" />
                    <span>Exam Mode</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    );
  }

  // ==================== ACTIVE WORKBENCH VIEW ====================
  const activeDevSpec = scenario.devices.find((d) => d.id === selectedDevId) ?? scenario.devices[0];
  const activeRuntime = devStates[activeDevSpec.id];
  const evaluation = evaluateScenario(scenario, devStates, faultActive);
  const devMap = Object.fromEntries(scenario.devices.map((d) => [d.id, d]));

  const handleCliSubmit = (e: FormEvent) => {
    e.preventDefault();
    executeCliOnSelected(cliInput);
    setCliInput('');
  };

  const handleCliKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp' && cmdHist.length > 0 && histIdx < cmdHist.length - 1) {
      e.preventDefault();
      const n = histIdx + 1;
      setHistIdx(n);
      setCliInput(cmdHist[n]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx > 0) {
        const n = histIdx - 1;
        setHistIdx(n);
        setCliInput(cmdHist[n]);
      } else {
        setHistIdx(-1);
        setCliInput('');
      }
    }
  };

  return (
    <div className="space-y-4">
      {/* Workbench Header Bar */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <button
              onClick={() => setActiveScenarioId(null)}
              className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 font-medium hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Semua Lab</span>
            </button>
            <span>·</span>
            <span className="font-mono">Lab {String(scenario.number).padStart(2, '0')} · {CERT_METADATA[scenario.cert].shortName}</span>
            <span>·</span>
            <span className={mode === 'exam' ? 'text-amber-500 font-semibold' : 'text-sky-500 font-semibold'}>
              {mode === 'exam' ? 'EXAM MODE' : 'LEARNING MODE'}
            </span>
          </div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{scenario.title}</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mode === 'exam' && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400 font-mono text-xs font-semibold tabular-nums">
              <Clock className="w-3.5 h-3.5" />
              <span>{fmtSeconds(timerSec)}</span>
            </div>
          )}

          {(mode === 'learning' || submittedResult) && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 font-mono text-xs font-semibold tabular-nums">
              <Trophy className="w-3.5 h-3.5 text-emerald-500" />
              <span>
                {evaluation.earned}/{evaluation.maxScore} ({evaluation.percent}%)
              </span>
            </div>
          )}

          <button
            onClick={toggleFaultInjection}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
              faultActive
                ? 'border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-400'
                : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-rose-500'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>{faultActive ? 'Fault Aktif' : 'Inject Fault'}</span>
          </button>

          <button
            onClick={() => launchScenario(scenario, mode)}
            className="p-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-sky-500 cursor-pointer"
            title="Reset Lab"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setShowExternal((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer hover:border-sky-500"
          >
            <Info className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">GNS3/EVE-NG/CML</span>
          </button>

          <button
            onClick={handleSubmitLab}
            className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            Nilai Lab
          </button>
        </div>
      </section>

      {/* Transparent Simulation Scope & External Integration Panel */}
      {showExternal && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                Transparansi Batasan Simulasi — Level: {scenario.simulationDepth}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
                {scenario.simulationLimitation}
              </p>
            </div>
            <button
              onClick={downloadLabBundle}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold cursor-pointer shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Ekspor Bundle Lab</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
              <div className="font-semibold text-slate-900 dark:text-slate-100 mb-1">GNS3</div>
              <p className="text-slate-600 dark:text-slate-400">{scenario.externalNotes.gns3}</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
              <div className="font-semibold text-slate-900 dark:text-slate-100 mb-1">EVE-NG</div>
              <p className="text-slate-600 dark:text-slate-400">{scenario.externalNotes.eveNg}</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
              <div className="font-semibold text-slate-900 dark:text-slate-100 mb-1">Cisco CML</div>
              <p className="text-slate-600 dark:text-slate-400">{scenario.externalNotes.cml}</p>
            </div>
          </div>
        </section>
      )}

      {/* Exam Submission Result Banner */}
      {submittedResult && (
        <section
          className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
            submittedResult.percent >= 70
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              : 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300'
          }`}
        >
          <div>
            <div className="font-semibold text-sm">
              Hasil Penilaian ({submittedResult.mode.toUpperCase()}): {submittedResult.score}/{submittedResult.maxScore} ({submittedResult.percent}%) —{' '}
              {submittedResult.percent >= 70 ? 'LULUS TARGET LAB' : 'PERLU PERBAIKAN'}
            </div>
            <div className="mt-0.5 tabular-nums">
              {submittedResult.tasksPassed}/{submittedResult.totalTasks} tugas terpenuhi · Fault status:{' '}
              {submittedResult.faultResolved ? 'Normal / Pulih' : 'Masih Bermasalah'} · Waktu {fmtSeconds(submittedResult.durationSec)}
            </div>
          </div>
          <button
            onClick={() => setMode('learning')}
            className="px-3 py-1.5 rounded-lg bg-white/90 dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold cursor-pointer shrink-0"
          >
            Buka Penjelasan (Learning Mode)
          </button>
        </section>
      )}

      {/* Primary Two-Zone Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* LEFT: Topology + Per-Device CLI Console */}
        <div className="xl:col-span-7 space-y-4">
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
            <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                Topologi Interaktif — Klik perangkat untuk membuka konsol
              </span>
              <div className="flex items-center gap-1">
                <button onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.1).toFixed(1))))} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="font-mono tabular-nums w-10 text-center text-[11px]">{Math.round(zoom * 100)}%</span>
                <button onClick={() => setZoom((z) => Math.min(1.4, Number((z + 0.1).toFixed(1))))} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <div className="overflow-auto bg-slate-100/70 dark:bg-[#09101E]">
              <svg
                viewBox="0 0 720 320"
                className="w-full min-w-[540px] block origin-top-left transition-transform"
                style={{ transform: `scale(${zoom})`, maxHeight: 265 }}
              >
                <defs>
                  <pattern id="eLabGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                    <path d="M 24 0 L 0 0 0 24" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-slate-300/60 dark:text-slate-800/80" />
                  </pattern>
                </defs>
                <rect width="720" height="320" fill="url(#eLabGrid)" />
                {scenario.links.map((lk, idx) => {
                  const a = devMap[lk.from];
                  const b = devMap[lk.to];
                  if (!a || !b) return null;
                  const mx = (a.x + b.x) / 2;
                  const my = (a.y + b.y) / 2;
                  return (
                    <g key={idx}>
                      <line
                        x1={a.x}
                        y1={a.y}
                        x2={b.x}
                        y2={b.y}
                        stroke={faultActive && (a.id === scenario.fault.affectedDeviceId || b.id === scenario.fault.affectedDeviceId) ? '#ef4444' : lk.highlight ? '#0ea5e9' : '#64748b'}
                        strokeWidth={lk.trunk ? 3 : 2}
                        strokeDasharray={lk.dashed ? '6 4' : undefined}
                      />
                      <text x={mx} y={my - 7} textAnchor="middle" className="text-[9px] font-mono fill-slate-600 dark:fill-slate-400">
                        {lk.label}
                      </text>
                    </g>
                  );
                })}
                {scenario.devices.map((dev) => {
                  const meta = NODE_META[dev.type];
                  const isSelected = dev.id === activeDevSpec.id;
                  const isFaulted = faultActive && dev.id === scenario.fault.affectedDeviceId && !evaluation.faultRecovered;
                  return (
                    <g key={dev.id} transform={`translate(${dev.x}, ${dev.y})`} onClick={() => setSelectedDevId(dev.id)} className="cursor-pointer">
                      {isSelected && <circle r="30" fill="none" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4 3" />}
                      <rect
                        x="-25"
                        y="-17"
                        width="50"
                        height="34"
                        rx={dev.type === 'router' || dev.type === 'cloud' ? 17 : 7}
                        fill={isFaulted ? '#dc2626' : meta.fill}
                        stroke={isSelected ? '#ffffff' : 'rgba(226,232,240,0.4)'}
                        strokeWidth="1.5"
                      />
                      <text textAnchor="middle" y="4" fill="#fff" className="text-[10px] font-mono font-semibold">
                        {meta.tag}
                      </text>
                      <text textAnchor="middle" y="33" className="text-[11px] font-semibold fill-slate-900 dark:fill-slate-100">
                        {dev.name}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </section>

          {/* Device Tabs + CLI Console */}
          <section className="rounded-xl border border-slate-800 bg-[#070D19] overflow-hidden flex flex-col">
            <div className="px-3 py-2 bg-[#0E172A] border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1">
                {scenario.devices.map((d) => (
                  <button
                    key={d.id}
                    onClick={() => setSelectedDevId(d.id)}
                    className={`px-2.5 py-1 rounded-md font-mono text-[11px] cursor-pointer transition-colors ${
                      d.id === activeDevSpec.id
                        ? 'bg-sky-600 text-white font-semibold'
                        : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                    }`}
                  >
                    {d.name}
                  </button>
                ))}
              </div>
              <span className="inline-flex items-center gap-1 text-[10px] font-mono text-amber-400">
                <Terminal className="w-3 h-3" />
                [Simulated CLI]
              </span>
            </div>

            <div ref={termRef} className="p-4 font-mono text-xs leading-relaxed h-[250px] overflow-y-auto space-y-1">
              {activeRuntime?.terminal.map((line, i) => (
                <pre
                  key={i}
                  className={`whitespace-pre-wrap break-words ${
                    line.kind === 'cmd'
                      ? 'text-sky-300 font-semibold'
                      : line.kind === 'err'
                        ? 'text-rose-400'
                        : line.kind === 'sys'
                          ? 'text-amber-300/90'
                          : 'text-emerald-300'
                  }`}
                >
                  {line.text}
                </pre>
              ))}
            </div>

            <form onSubmit={handleCliSubmit} className="border-t border-slate-800 bg-[#0B1222] px-4 py-2.5 flex items-center gap-2">
              <span className="font-mono text-xs text-sky-400 font-semibold shrink-0">
                {activeRuntime ? getPrompt(activeDevSpec.name, activeRuntime) : `${activeDevSpec.name}>`}
              </span>
              <input
                value={cliInput}
                onChange={(e) => setCliInput(e.target.value)}
                onKeyDown={handleCliKey}
                spellCheck={false}
                placeholder="Ketik perintah IOS (mis. conf t, show ip route, ?)..."
                className="flex-1 bg-transparent text-slate-100 font-mono text-xs focus:outline-none placeholder:text-slate-600"
              />
              <button type="submit" className="px-3 py-1 rounded bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium cursor-pointer">
                Enter
              </button>
            </form>
          </section>
        </div>

        {/* RIGHT: Engineering Deck (Tasks, IP Table, Requirements, Fault, Configs) */}
        <aside className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
          <div className="p-2 border-b border-slate-200 dark:border-slate-800 flex flex-wrap gap-1 bg-slate-50 dark:bg-slate-900/50">
            {[
              { id: 'tasks', label: 'Task List' },
              { id: 'ip', label: 'IP Table' },
              { id: 'requirements', label: 'Specs' },
              { id: 'fault', label: 'Fault' },
              { id: 'configs', label: 'Initial' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setSubTab(t.id as LabSubTab)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer whitespace-nowrap ${
                  subTab === t.id
                    ? 'bg-white dark:bg-slate-800 text-sky-600 dark:text-sky-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="p-5 max-h-[600px] overflow-y-auto space-y-4">
            {subTab === 'tasks' && (
              <>
                {mode === 'exam' && !submittedResult && (
                  <div className="p-3 rounded-lg border border-amber-500/30 bg-amber-500/10 text-xs text-amber-700 dark:text-amber-300">
                    Exam Mode aktif: petunjuk, penjelasan, solusi, dan AI Tutor disembunyikan hingga Anda menekan tombol "Nilai Lab".
                  </div>
                )}

                {evaluation.taskResults.map(({ task, passed }) => {
                  const showFeedback = mode === 'learning' || Boolean(submittedResult);
                  return (
                    <div
                      key={task.id}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2">
                          {showFeedback ? (
                            passed ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                            ) : (
                              <Circle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                            )
                          ) : (
                            <Circle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                          )}
                          <div>
                            <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                              {task.title}
                            </div>
                            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                              Target: {devMap[task.deviceId]?.name} · {task.points} poin
                            </div>
                          </div>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pl-6">
                        {task.description}
                      </p>

                      {mode === 'learning' && (
                        <div className="pl-6 space-y-2">
                          <div className="text-[11px] text-amber-600 dark:text-amber-400 bg-amber-500/10 rounded-md px-2.5 py-1.5">
                            Petunjuk: {task.hint}
                          </div>
                          <div className="flex flex-wrap items-center gap-3 text-[11px]">
                            <button
                              onClick={() => setShowSolutionId(showSolutionId === task.id ? null : task.id)}
                              className="text-sky-600 dark:text-sky-400 font-medium hover:underline cursor-pointer"
                            >
                              {showSolutionId === task.id ? 'Tutup Solusi' : 'Lihat Solusi'}
                            </button>
                            <button
                              onClick={() => applySolutionCommands(task.deviceId, task.solutionCommands)}
                              className="text-emerald-600 dark:text-emerald-400 font-medium hover:underline cursor-pointer"
                            >
                              Terapkan ke Console
                            </button>
                            <button
                              onClick={() => {
                                onAskTutor(
                                  `Saya sedang mengerjakan Enterprise Lab "${scenario.title}" (${CERT_METADATA[scenario.cert].code}), tugas "${task.title}" pada perangkat ${devMap[task.deviceId]?.name}. Jelaskan konsep, urutan konfigurasi Cisco IOS/IOS-XE, dan perintah verifikasinya.`
                                );
                                onNavigate('tutor');
                              }}
                              className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 font-medium hover:underline cursor-pointer"
                            >
                              <Sparkles className="w-3 h-3" />
                              <span>Tanya AI</span>
                            </button>
                          </div>
                          {showSolutionId === task.id && (
                            <pre className="p-2.5 rounded-md bg-[#070D19] text-emerald-300 font-mono text-[11px] overflow-x-auto">
                              {task.solutionCommands.join('\n')}
                            </pre>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </>
            )}

            {subTab === 'ip' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[11px] font-mono tabular-nums">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 font-sans">
                      <th className="py-2 pr-2">Perangkat</th>
                      <th className="py-2 px-2">Interface</th>
                      <th className="py-2 px-2">IP / Mask</th>
                      <th className="py-2 pl-2">VLAN / VRF</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {scenario.addressingTable.map((row, idx) => (
                      <tr key={idx}>
                        <td className="py-2.5 pr-2 font-semibold text-slate-900 dark:text-slate-100">{row.device}</td>
                        <td className="py-2.5 px-2 text-slate-600 dark:text-slate-300">{row.interfaceName}</td>
                        <td className="py-2.5 px-2 text-sky-600 dark:text-sky-400">{row.ipMask}</td>
                        <td className="py-2.5 pl-2 font-sans text-slate-500 dark:text-slate-400">{row.vlanOrVrf}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {subTab === 'requirements' && (
              <div className="space-y-5 text-xs">
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">Network Requirements</h3>
                  <ul className="list-disc pl-4 space-y-1.5 text-slate-700 dark:text-slate-300 leading-relaxed">
                    {scenario.requirements.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">Perintah Verifikasi</h3>
                  <div className="space-y-2">
                    {scenario.verificationCommands.map((vc, i) => (
                      <div key={i} className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono">
                        <div className="text-sky-600 dark:text-sky-400 font-semibold">{vc.device}# {vc.cmd}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          Expected snippet: {vc.expectedSnippet}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">Expected Final State</h3>
                  <ul className="list-disc pl-4 space-y-1.5 text-emerald-700 dark:text-emerald-400 leading-relaxed">
                    {scenario.expectedResult.map((er, i) => (
                      <li key={i}>{er}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {subTab === 'fault' && (
              <div className="space-y-4 text-xs">
                <div className="p-4 rounded-xl border border-rose-500/30 bg-rose-500/10 space-y-2">
                  <div className="flex items-center gap-2 font-semibold text-rose-600 dark:text-rose-400">
                    <AlertTriangle className="w-4 h-4" />
                    <span>{scenario.fault.title}</span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{scenario.fault.symptom}</p>
                  <div className="font-mono text-[11px] text-slate-500">
                    Perangkat terdampak: {devMap[scenario.fault.affectedDeviceId]?.name} · Status:{' '}
                    <span className={faultActive ? (evaluation.faultRecovered ? 'text-emerald-500 font-semibold' : 'text-rose-500 font-semibold') : 'text-slate-500'}>
                      {faultActive ? (evaluation.faultRecovered ? 'Berhasil Dipulihkan' : 'Gangguan Aktif') : 'Belum Diinjeksikan'}
                    </span>
                  </div>
                </div>

                <button
                  onClick={toggleFaultInjection}
                  className="w-full py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold cursor-pointer"
                >
                  {faultActive ? 'Matikan Simulasi Fault' : 'Inject Fault Sekarang'}
                </button>

                {mode === 'learning' && (
                  <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                    <div>
                      <div className="font-semibold text-slate-900 dark:text-slate-100 mb-1">Akar Masalah (Root Cause)</div>
                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{scenario.fault.rootCause}</p>
                    </div>
                    <div>
                      <div className="font-semibold text-slate-900 dark:text-slate-100 mb-1">Petunjuk Perbaikan</div>
                      <p className="text-amber-600 dark:text-amber-400">{scenario.fault.fixHint}</p>
                    </div>
                    <pre className="p-3 rounded-lg bg-[#070D19] text-emerald-300 font-mono text-[11px] overflow-x-auto">
                      {scenario.fault.solutionCommands.join('\n')}
                    </pre>
                  </div>
                )}
              </div>
            )}

            {subTab === 'configs' && (
              <div className="space-y-4">
                {scenario.devices.map((dev) => {
                  const cfg = dev.initialConfig.join('\n') || '! (Tidak ada konfigurasi awal)';
                  return (
                    <div key={dev.id} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {dev.name} <span className="font-normal text-slate-500">· {dev.platform}</span>
                        </span>
                        <button
                          onClick={() => {
                            navigator.clipboard?.writeText(cfg).catch(() => {});
                            setCopiedId(dev.id);
                            setTimeout(() => setCopiedId(null), 1500);
                          }}
                          className="inline-flex items-center gap-1 text-[11px] text-sky-600 dark:text-sky-400 cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                          <span>{copiedId === dev.id ? 'Disalin' : 'Salin'}</span>
                        </button>
                      </div>
                      <pre className="p-3 rounded-lg bg-[#070D19] text-sky-100 font-mono text-[11px] overflow-x-auto border border-slate-800">
                        {cfg}
                      </pre>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
