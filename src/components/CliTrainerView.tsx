import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from 'react';
import { CheckCircle2, Circle, HelpCircle, RotateCcw, Terminal } from 'lucide-react';
import { CLI_SCENARIOS } from '../data/labs';
import { AppState } from '../types';

type CliMode = 'user' | 'priv' | 'config' | 'config-if' | 'config-router' | 'config-vlan' | 'config-line';

interface TerminalLine {
  kind: 'prompt' | 'output' | 'error' | 'info';
  text: string;
}

interface SimDeviceState {
  hostname: string;
  mode: CliMode;
  activeIntf: string;
  activeVlan: string;
  interfaces: Record<string, { ip: string; mask: string; up: boolean; mode?: string; accessVlan?: string; nativeVlan?: string }>;
  vlans: Record<string, string>;
  ospfPid: string | null;
  ospfRouterId: string;
  ospfNetworks: string[];
  ospfPassive: string[];
  configHistory: string[];
  executedCommands: string[];
}

const createInitialDevice = (hostname: string): SimDeviceState => ({
  hostname,
  mode: 'user',
  activeIntf: '',
  activeVlan: '',
  interfaces: {
    'GigabitEthernet0/0': { ip: 'unassigned', mask: '', up: false },
    'GigabitEthernet0/1': { ip: 'unassigned', mask: '', up: false },
    'FastEthernet0/1': { ip: 'unassigned', mask: '', up: true },
  },
  vlans: { '1': 'default' },
  ospfPid: null,
  ospfRouterId: '',
  ospfNetworks: [],
  ospfPassive: [],
  configHistory: [],
  executedCommands: [],
});

const promptSuffix = (mode: CliMode) => {
  switch (mode) {
    case 'user':
      return '>';
    case 'priv':
      return '#';
    case 'config':
      return '(config)#';
    case 'config-if':
      return '(config-if)#';
    case 'config-router':
      return '(config-router)#';
    case 'config-vlan':
      return '(config-vlan)#';
    case 'config-line':
      return '(config-line)#';
  }
};

function normalizeIntf(raw: string): string {
  const s = raw.trim().toLowerCase();
  if (s.startsWith('gi') && !s.startsWith('gigabit')) return 'GigabitEthernet' + s.replace(/^gi[a-z]*/, '');
  if (s.startsWith('fa') && !s.startsWith('fast')) return 'FastEthernet' + s.replace(/^fa[a-z]*/, '');
  return raw.trim();
}

interface CliTrainerViewProps {
  state: AppState;
  onCompleteScenario: (scenarioId: string, score: number) => void;
}

export function CliTrainerView({ state, onCompleteScenario }: CliTrainerViewProps) {
  const [scenarioId, setScenarioId] = useState(CLI_SCENARIOS[0].id);
  const scenario = CLI_SCENARIOS.find((s) => s.id === scenarioId) ?? CLI_SCENARIOS[0];

  const [dev, setDev] = useState<SimDeviceState>(() => createInitialDevice(scenario.initialHostname));
  const [lines, setLines] = useState<TerminalLine[]>([
    { kind: 'info', text: 'NetMaster IOS CLI Learning Simulator (BUKAN Cisco IOS asli — output bertanda simulasi).' },
    { kind: 'info', text: 'Ketik "?" untuk bantuan perintah cepat atau gunakan tombol Panah Atas/Bawah untuk riwayat.' },
  ]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const [showSolution, setShowSolution] = useState(false);
  const [activeHint, setActiveHint] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [lines]);

  const resetScenario = (nextScenario = scenario) => {
    setDev(createInitialDevice(nextScenario.initialHostname));
    setLines([
      { kind: 'info', text: `Skenario dimuat: ${nextScenario.title} [Simulator Pembelajaran]` },
      { kind: 'info', text: 'Ketik "enable" untuk masuk ke Privileged EXEC mode.' },
    ]);
    setShowSolution(false);
    setActiveHint(null);
    setInput('');
  };

  const evaluateChecks = (device: SimDeviceState) => {
    return scenario.expectedChecks.map((chk) => {
      const target = chk.matchType === 'config' ? device.configHistory : device.executedCommands;
      const needle = chk.pattern.toLowerCase();
      const passed = target.some((entry) => entry.toLowerCase().includes(needle));
      return { ...chk, passed };
    });
  };

  const checks = evaluateChecks(dev);
  const passedCount = checks.filter((c) => c.passed).length;
  const scorePct = Math.round((passedCount / checks.length) * 100);

  const runCommand = (rawCmd: string) => {
    const trimmed = rawCmd.trim();
    const currentPrompt = `${dev.hostname}${promptSuffix(dev.mode)} `;
    const out: TerminalLine[] = [{ kind: 'prompt', text: `${currentPrompt}${trimmed}` }];

    if (!trimmed) {
      setLines((prev) => [...prev, ...out]);
      return;
    }

    const lower = trimmed.toLowerCase();
    const next: SimDeviceState = {
      ...dev,
      interfaces: { ...dev.interfaces },
      vlans: { ...dev.vlans },
      ospfNetworks: [...dev.ospfNetworks],
      ospfPassive: [...dev.ospfPassive],
      configHistory: [...dev.configHistory],
      executedCommands: [...dev.executedCommands, lower],
    };

    const expandShow = (cmd: string) => {
      if (cmd === 'sh ip int br' || cmd === 'show ip int br') return 'show ip interface brief';
      if (cmd === 'sh run' || cmd === 'show run') return 'show running-config';
      if (cmd === 'sh vlan br' || cmd === 'show vlan br') return 'show vlan brief';
      if (cmd === 'sh ip ospf nei' || cmd === 'show ip ospf nei') return 'show ip ospf neighbor';
      if (cmd === 'sh eth sum' || cmd === 'show eth sum') return 'show etherchannel summary';
      if (cmd === 'sh sp' || cmd === 'show sp') return 'show spanning-tree';
      return cmd;
    };

    const normalized = expandShow(lower);
    if (normalized !== lower) next.executedCommands.push(normalized);

    if (lower === '?') {
      out.push({
        kind: 'output',
        text:
          dev.mode === 'user'
            ? '  enable             Masuk ke Privileged EXEC mode\n  show ip interface brief'
            : dev.mode === 'priv'
              ? '  configure terminal Masuk ke Global Configuration\n  show running-config\n  show ip interface brief\n  show ip route\n  show ip ospf neighbor\n  show vlan brief\n  show spanning-tree\n  show etherchannel summary\n  show interfaces'
              : '  hostname <NAME>\n  interface <Gi0/0 | Gi0/1 | Fa0/1>\n  vlan <ID>\n  router ospf <PID>\n  ip address <IP> <MASK>\n  no shutdown\n  switchport mode <access|trunk>\n  switchport access vlan <ID>\n  switchport trunk native vlan <ID>\n  router-id <ID>\n  network <NET> <WC> area <AREA>\n  passive-interface <INTF>\n  exit | end',
      });
    } else if (lower === 'enable' || lower === 'en') {
      if (dev.mode === 'user') next.mode = 'priv';
      else out.push({ kind: 'error', text: '% Invalid input in current mode.' });
    } else if (lower === 'configure terminal' || lower === 'conf t') {
      if (dev.mode === 'priv') next.mode = 'config';
      else out.push({ kind: 'error', text: '% Enter Privileged EXEC mode first using "enable".' });
    } else if (lower === 'end') {
      if (dev.mode !== 'user') next.mode = 'priv';
    } else if (lower === 'exit') {
      if (dev.mode === 'config-if' || dev.mode === 'config-router' || dev.mode === 'config-vlan' || dev.mode === 'config-line') next.mode = 'config';
      else if (dev.mode === 'config') next.mode = 'priv';
      else if (dev.mode === 'priv') next.mode = 'user';
    } else if (lower.startsWith('hostname ') && dev.mode === 'config') {
      const name = trimmed.split(/\s+/)[1];
      if (name) {
        next.hostname = name;
        next.configHistory.push(`hostname ${name}`);
      }
    } else if ((lower.startsWith('interface ') || lower.startsWith('int ')) && dev.mode === 'config') {
      const rawIntf = trimmed.replace(/^(interface|int)\s+/i, '');
      const fullIntf = normalizeIntf(rawIntf);
      next.activeIntf = fullIntf;
      next.mode = 'config-if';
      if (!next.interfaces[fullIntf]) next.interfaces[fullIntf] = { ip: 'unassigned', mask: '', up: false };
      next.configHistory.push(`interface ${fullIntf}`);
    } else if (lower.startsWith('ip address ') && dev.mode === 'config-if') {
      const parts = trimmed.split(/\s+/);
      if (parts.length >= 4) {
        next.interfaces[next.activeIntf] = { ...next.interfaces[next.activeIntf], ip: parts[2], mask: parts[3] };
        next.configHistory.push(`ip address ${parts[2]} ${parts[3]}`);
      } else {
        out.push({ kind: 'error', text: '% Incomplete command. Gunakan: ip address <IP> <MASK>' });
      }
    } else if ((lower === 'no shutdown' || lower === 'no shut') && dev.mode === 'config-if') {
      next.interfaces[next.activeIntf] = { ...next.interfaces[next.activeIntf], up: true };
      next.configHistory.push('no shutdown');
      out.push({ kind: 'output', text: `[Simulated Output] %LINK-3-UPDOWN: Interface ${next.activeIntf}, changed state to up` });
    } else if (lower === 'shutdown' && dev.mode === 'config-if') {
      next.interfaces[next.activeIntf] = { ...next.interfaces[next.activeIntf], up: false };
      out.push({ kind: 'output', text: `[Simulated Output] %LINK-5-CHANGED: Interface ${next.activeIntf}, changed state to administratively down` });
    } else if (lower.startsWith('vlan ') && dev.mode === 'config') {
      const vid = trimmed.split(/\s+/)[1];
      if (vid && /^\d+$/.test(vid)) {
        next.activeVlan = vid;
        next.vlans[vid] = next.vlans[vid] || `VLAN${vid}`;
        next.mode = 'config-vlan';
        next.configHistory.push(`vlan ${vid}`);
      } else {
        out.push({ kind: 'error', text: '% Invalid VLAN ID.' });
      }
    } else if (lower.startsWith('name ') && dev.mode === 'config-vlan') {
      const vname = trimmed.replace(/^name\s+/i, '');
      next.vlans[next.activeVlan] = vname;
      next.configHistory.push(`name ${vname}`);
    } else if (lower.startsWith('switchport mode ') && dev.mode === 'config-if') {
      const m = trimmed.split(/\s+/)[2]?.toLowerCase();
      if (m === 'access' || m === 'trunk') {
        next.interfaces[next.activeIntf] = { ...next.interfaces[next.activeIntf], mode: m };
        next.configHistory.push(`switchport mode ${m}`);
      } else {
        out.push({ kind: 'error', text: '% Gunakan access atau trunk.' });
      }
    } else if (lower.startsWith('switchport access vlan ') && dev.mode === 'config-if') {
      const vid = trimmed.split(/\s+/)[3];
      next.interfaces[next.activeIntf] = { ...next.interfaces[next.activeIntf], accessVlan: vid };
      next.configHistory.push(`switchport access vlan ${vid}`);
    } else if (lower.startsWith('switchport trunk native vlan ') && dev.mode === 'config-if') {
      const vid = trimmed.split(/\s+/)[4];
      next.interfaces[next.activeIntf] = { ...next.interfaces[next.activeIntf], nativeVlan: vid };
      next.configHistory.push(`switchport trunk native vlan ${vid}`);
    } else if (lower.startsWith('router ospf ') && dev.mode === 'config') {
      const pid = trimmed.split(/\s+/)[2];
      next.ospfPid = pid;
      next.mode = 'config-router';
      next.configHistory.push(`router ospf ${pid}`);
    } else if (lower.startsWith('router-id ') && dev.mode === 'config-router') {
      const rid = trimmed.split(/\s+/)[1];
      next.ospfRouterId = rid;
      next.configHistory.push(`router-id ${rid}`);
    } else if (lower.startsWith('network ') && dev.mode === 'config-router') {
      next.ospfNetworks.push(trimmed);
      next.configHistory.push(trimmed);
    } else if (lower.startsWith('passive-interface ') && dev.mode === 'config-router') {
      const intf = normalizeIntf(trimmed.replace(/^passive-interface\s+/i, ''));
      next.ospfPassive.push(intf);
      next.configHistory.push(`passive-interface ${intf}`);
    } else if (lower.startsWith('line ') && dev.mode === 'config') {
      next.mode = 'config-line';
      next.configHistory.push(trimmed);
    } else if (normalized === 'show ip interface brief' && (dev.mode === 'priv' || dev.mode === 'user')) {
      const rows = Object.entries(next.interfaces).map(([name, info]) => {
        const status = info.up ? 'up' : 'administratively down';
        const proto = info.up ? 'up' : 'down';
        return `${name.padEnd(23)} ${info.ip.padEnd(15)} YES manual ${status.padEnd(22)} ${proto}`;
      });
      out.push({
        kind: 'output',
        text: `[Simulated Output]\nInterface               IP-Address      OK? Method Status                 Protocol\n${rows.join('\n')}`,
      });
    } else if (normalized === 'show running-config' && dev.mode === 'priv') {
      const intfBlocks = Object.entries(next.interfaces)
        .map(([n, i]) => {
          const linesIf = [`interface ${n}`];
          if (i.ip !== 'unassigned') linesIf.push(` ip address ${i.ip} ${i.mask}`);
          if (i.mode) linesIf.push(` switchport mode ${i.mode}`);
          if (i.accessVlan) linesIf.push(` switchport access vlan ${i.accessVlan}`);
          if (i.nativeVlan) linesIf.push(` switchport trunk native vlan ${i.nativeVlan}`);
          if (!i.up) linesIf.push(' shutdown');
          return linesIf.join('\n');
        })
        .join('\n!\n');
      const ospfBlock = next.ospfPid
        ? `\n!\nrouter ospf ${next.ospfPid}${next.ospfRouterId ? `\n router-id ${next.ospfRouterId}` : ''}${next.ospfPassive.map((p) => `\n passive-interface ${p}`).join('')}${next.ospfNetworks.map((n) => `\n ${n}`).join('')}`
        : '';
      out.push({
        kind: 'output',
        text: `[Simulated Output]\nhostname ${next.hostname}\n!\n${intfBlocks}${ospfBlock}\nend`,
      });
    } else if (normalized === 'show vlan brief' && dev.mode === 'priv') {
      const vRows = Object.entries(next.vlans).map(
        ([id, name]) => `${id.padEnd(4)} ${name.padEnd(32)} active    ${id === '10' ? 'Fa0/1' : ''}`
      );
      out.push({
        kind: 'output',
        text: `[Simulated Output]\nVLAN Name                             Status    Ports\n---- -------------------------------- --------- -------------------------------\n${vRows.join('\n')}`,
      });
    } else if (normalized === 'show ip route' && dev.mode === 'priv') {
      out.push({
        kind: 'output',
        text: `[Simulated Output]\nCodes: C - connected, L - local, O - OSPF, S - static\nC    192.168.10.0/24 is directly connected, GigabitEthernet0/0\nO    10.20.0.0/24 [110/2] via 10.0.12.2, 00:05:12, GigabitEthernet0/1`,
      });
    } else if (normalized === 'show ip ospf neighbor' && dev.mode === 'priv') {
      out.push({
        kind: 'output',
        text: `[Simulated Output]\nNeighbor ID     Pri   State           Dead Time   Address         Interface\n${next.ospfPid ? '2.2.2.2           1   FULL/DR         00:00:36    10.0.12.2       GigabitEthernet0/1' : '(Belum ada proses OSPF aktif)'}`,
      });
    } else if (normalized === 'show spanning-tree' && dev.mode === 'priv') {
      out.push({
        kind: 'output',
        text: `[Simulated Output]\nVLAN0001\n  Spanning tree enabled protocol rstp\n  Root ID    Priority 24577 · Address aabb.cc00.0100\n  Gi0/1      Desg FWD 4   128.1  P2p`,
      });
    } else if (normalized === 'show etherchannel summary' && dev.mode === 'priv') {
      out.push({
        kind: 'output',
        text: `[Simulated Output]\nGroup  Port-channel  Protocol    Ports\n1      Po1(SU)         LACP      Gi0/1(P)    Gi0/2(P)`,
      });
    } else if (normalized === 'show interfaces' && dev.mode === 'priv') {
      out.push({
        kind: 'output',
        text: `[Simulated Output]\nGigabitEthernet0/0 is ${next.interfaces['GigabitEthernet0/0']?.up ? 'up, line protocol is up' : 'administratively down, line protocol is down'}\n  MTU 1500 bytes, BW 1000000 Kbit/sec, DLY 10 usec`,
      });
    } else {
      out.push({
        kind: 'error',
        text: `% Invalid input detected at '^' marker. Periksa mode saat ini (${dev.mode}) atau ketik "?".`,
      });
    }

    setDev(next);
    setLines((prev) => [...prev, ...out]);
    setHistory((prev) => [trimmed, ...prev].slice(0, 30));
    setHistIdx(-1);

    const updatedChecks = evaluateChecks(next);
    const allDone = updatedChecks.every((c) => c.passed);
    if (allDone) {
      onCompleteScenario(scenario.id, 100);
      setLines((prev) => [
        ...prev,
        { kind: 'info', text: `Selamat! Seluruh target skenario "${scenario.title}" berhasil dipenuhi (Nilai: 100%).` },
      ]);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runCommand(input);
    setInput('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length > 0 && histIdx < history.length - 1) {
        const nextIdx = histIdx + 1;
        setHistIdx(nextIdx);
        setInput(history[nextIdx]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx > 0) {
        const nextIdx = histIdx - 1;
        setHistIdx(nextIdx);
        setInput(history[nextIdx]);
      } else {
        setHistIdx(-1);
        setInput('');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Scenario Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          {CLI_SCENARIOS.map((sc) => {
            const active = sc.id === scenario.id;
            const best = state.completedCli[sc.id];
            return (
              <button
                key={sc.id}
                onClick={() => {
                  setScenarioId(sc.id);
                  resetScenario(sc);
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-sky-500 border-sky-500 text-white'
                    : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-sky-500/60'
                }`}
              >
                {sc.title} {best ? `(${best}%)` : ''}
              </button>
            );
          })}
        </div>

        <button
          onClick={() => resetScenario(scenario)}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300 hover:border-sky-500 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Console</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Terminal Console */}
        <section className="lg:col-span-8 rounded-xl border border-slate-800 bg-[#070D19] overflow-hidden flex flex-col min-h-[460px]">
          <div className="px-4 py-2.5 bg-[#0E172A] border-b border-slate-800 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-200">
              <Terminal className="w-4 h-4 text-sky-400" />
              <span>{dev.hostname} — Mode: {dev.mode}</span>
            </div>
            <span className="text-[11px] font-mono text-amber-400">Simulator Pembelajaran</span>
          </div>

          <div
            ref={scrollRef}
            className="flex-1 p-4 font-mono text-xs leading-relaxed overflow-y-auto space-y-1.5 max-h-[420px]"
          >
            {lines.map((line, i) => (
              <pre
                key={i}
                className={`whitespace-pre-wrap break-words ${
                  line.kind === 'prompt'
                    ? 'text-sky-300 font-semibold'
                    : line.kind === 'error'
                      ? 'text-rose-400'
                      : line.kind === 'info'
                        ? 'text-amber-300/90'
                        : 'text-emerald-300'
                }`}
              >
                {line.text}
              </pre>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="border-t border-slate-800 bg-[#0B1222] px-4 py-3 flex items-center gap-2">
            <span className="font-mono text-xs text-sky-400 font-semibold shrink-0">
              {dev.hostname}
              {promptSuffix(dev.mode)}
            </span>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              autoComplete="off"
              spellCheck={false}
              placeholder="Ketik perintah IOS (mis. enable, conf t, ?)..."
              className="flex-1 bg-transparent text-slate-100 font-mono text-xs focus:outline-none placeholder:text-slate-600"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-md bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium cursor-pointer shrink-0"
            >
              Enter
            </button>
          </form>
        </section>

        {/* Evaluation Sidebar */}
        <aside className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-5">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {scenario.cert} · {scenario.difficulty}
            </div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-1">
              {scenario.title}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
              {scenario.description}
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-200">Evaluasi Konfigurasi</span>
              <span className="font-mono tabular-nums font-semibold text-sky-600 dark:text-sky-400">
                {passedCount}/{checks.length} ({scorePct}%)
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${scorePct}%` }} />
            </div>
          </div>

          <div className="space-y-2">
            {checks.map((chk) => (
              <div
                key={chk.id}
                className="flex items-start justify-between gap-2 text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-800"
              >
                <div className="flex items-start gap-2">
                  {chk.passed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  )}
                  <span className={chk.passed ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-700 dark:text-slate-300'}>
                    {chk.label}
                  </span>
                </div>
                {!chk.passed && (
                  <button
                    onClick={() => setActiveHint(chk.hint)}
                    title="Lihat petunjuk"
                    className="text-slate-400 hover:text-sky-500 cursor-pointer shrink-0"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {activeHint && (
            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/25 text-xs text-amber-700 dark:text-amber-300">
              Petunjuk: <span className="font-mono">{activeHint}</span>
            </div>
          )}

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
            <button
              onClick={() => setShowSolution((s) => !s)}
              className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
            >
              {showSolution ? 'Sembunyikan Solusi' : 'Lihat Solusi Referensi'}
            </button>
          </div>

          {showSolution && (
            <pre className="p-3 rounded-lg bg-[#0B1120] text-sky-200 font-mono text-[11px] leading-relaxed overflow-x-auto border border-slate-800">
              {scenario.solution.join('\n')}
            </pre>
          )}
        </aside>
      </div>
    </div>
  );
}
