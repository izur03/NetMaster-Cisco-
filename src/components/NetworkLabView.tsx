import { useMemo, useState } from 'react';
import { Link2, Plus, Power, Play, ZoomIn, ZoomOut, Trash2, Info } from 'lucide-react';
import { EXTERNAL_LAB_PLATFORMS, LAB_TOPOLOGY_PRESETS } from '../data/labs';
import { LabLink, LabNode } from '../types';

interface NetworkLabViewProps {
  completedLabs: string[];
  onCompleteLab: (labId: string) => void;
}

const NODE_STYLE: Record<LabNode['type'], { label: string; color: string }> = {
  router: { label: 'RTR', color: '#0284c7' },
  l2switch: { label: 'L2SW', color: '#0f766e' },
  l3switch: { label: 'L3SW', color: '#0369a1' },
  pc: { label: 'PC', color: '#475569' },
  server: { label: 'SRV', color: '#334155' },
  firewall: { label: 'FW', color: '#b45309' },
  cloud: { label: 'WAN', color: '#4f46e5' },
  ap: { label: 'AP', color: '#0d9488' },
};

function findPath(startId: string, endId: string, nodes: LabNode[], links: LabLink[]): string[] | null {
  const upNodes = new Set(nodes.filter((n) => n.interfaceUp).map((n) => n.id));
  if (!upNodes.has(startId) || !upNodes.has(endId)) return null;
  const adj: Record<string, string[]> = {};
  nodes.forEach((n) => (adj[n.id] = []));
  links.forEach((lk) => {
    if (lk.up && upNodes.has(lk.from) && upNodes.has(lk.to)) {
      adj[lk.from]?.push(lk.to);
      adj[lk.to]?.push(lk.from);
    }
  });
  const queue: string[][] = [[startId]];
  const visited = new Set([startId]);
  while (queue.length > 0) {
    const path = queue.shift()!;
    const last = path[path.length - 1];
    if (last === endId) return path;
    for (const next of adj[last] ?? []) {
      if (!visited.has(next)) {
        visited.add(next);
        queue.push([...path, next]);
      }
    }
  }
  return null;
}

export function NetworkLabView({ completedLabs, onCompleteLab }: NetworkLabViewProps) {
  const [presetId, setPresetId] = useState(LAB_TOPOLOGY_PRESETS[0].id);
  const [nodes, setNodes] = useState<LabNode[]>(() => LAB_TOPOLOGY_PRESETS[0].nodes);
  const [links, setLinks] = useState<LabLink[]>(() => LAB_TOPOLOGY_PRESETS[0].links);
  const [selectedId, setSelectedId] = useState<string>(LAB_TOPOLOGY_PRESETS[0].nodes[0].id);
  const [linkModeFrom, setLinkModeFrom] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);

  const [srcNode, setSrcNode] = useState<string>(LAB_TOPOLOGY_PRESETS[0].nodes[0].id);
  const [dstNode, setDstNode] = useState<string>(
    LAB_TOPOLOGY_PRESETS[0].nodes[LAB_TOPOLOGY_PRESETS[0].nodes.length - 1].id
  );
  const [consoleLog, setConsoleLog] = useState<string[]>([
    '[Engine Simulasi Edukasi] Pilih topologi, klik perangkat untuk mengatur IP/VLAN/Routing, lalu jalankan Ping / Traceroute.',
  ]);
  const [showExternal, setShowExternal] = useState(false);

  const selectedNode = useMemo(() => nodes.find((n) => n.id === selectedId) ?? nodes[0], [nodes, selectedId]);

  const loadPreset = (id: string) => {
    const preset = LAB_TOPOLOGY_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    setPresetId(id);
    setNodes(preset.nodes.map((n) => ({ ...n })));
    setLinks(preset.links.map((l) => ({ ...l })));
    setSelectedId(preset.nodes[0].id);
    setSrcNode(preset.nodes[0].id);
    setDstNode(preset.nodes[preset.nodes.length - 1].id);
    setLinkModeFrom(null);
    setConsoleLog([`[Simulated State] Topologi "${preset.name}" dimuat — ${preset.description}`]);
  };

  const handleAddNode = (type: LabNode['type']) => {
    const idx = nodes.length + 1;
    const id = `node-${Date.now()}`;
    const newNode: LabNode = {
      id,
      name: `${NODE_STYLE[type].label}-${idx}`,
      type,
      x: 120 + ((idx * 95) % 480),
      y: 90 + ((idx * 65) % 210),
      ip: `192.168.${idx}.10`,
      mask: '255.255.255.0',
      vlan: 10,
      routingProtocol: type === 'router' || type === 'l3switch' ? 'OSPF' : 'None',
      interfaceUp: true,
    };
    setNodes((prev) => [...prev, newNode]);
    setSelectedId(id);
    setConsoleLog((prev) => [...prev, `Perangkat baru ditambahkan: ${newNode.name} (${newNode.ip})`]);
  };

  const handleNodeClick = (node: LabNode) => {
    if (linkModeFrom) {
      if (linkModeFrom !== node.id) {
        const exists = links.some(
          (l) => (l.from === linkModeFrom && l.to === node.id) || (l.from === node.id && l.to === linkModeFrom)
        );
        if (!exists) {
          setLinks((prev) => [
            ...prev,
            {
              id: `lnk-${Date.now()}`,
              from: linkModeFrom,
              to: node.id,
              fromIntf: 'Gi0/x',
              toIntf: 'Gi0/y',
              up: true,
            },
          ]);
          const fromName = nodes.find((n) => n.id === linkModeFrom)?.name ?? linkModeFrom;
          setConsoleLog((prev) => [...prev, `Link terhubung: ${fromName} ↔ ${node.name}`]);
        }
      }
      setLinkModeFrom(null);
      return;
    }
    setSelectedId(node.id);
  };

  const updateSelected = (patch: Partial<LabNode>) => {
    if (!selectedNode) return;
    setNodes((prev) => prev.map((n) => (n.id === selectedNode.id ? { ...n, ...patch } : n)));
  };

  const deleteSelected = () => {
    if (!selectedNode || nodes.length <= 2) return;
    const nextNodes = nodes.filter((n) => n.id !== selectedNode.id);
    setNodes(nextNodes);
    setLinks((prev) => prev.filter((l) => l.from !== selectedNode.id && l.to !== selectedNode.id));
    setSelectedId(nextNodes[0].id);
  };

  const runTest = (mode: 'ping' | 'trace' | 'route') => {
    const a = nodes.find((n) => n.id === srcNode);
    const b = nodes.find((n) => n.id === dstNode);
    if (!a || !b) return;

    if (mode === 'route') {
      const target = selectedNode ?? a;
      const lines = [
        `[Simulated Output] ${target.name}# show ip route`,
        `C    ${target.ip}/24 is directly connected`,
        ...nodes
          .filter((n) => n.id !== target.id && n.interfaceUp)
          .map((n) => {
            const p = findPath(target.id, n.id, nodes, links);
            if (!p) return `!    ${n.ip} unreachable (no active path)`;
            const nextHop = nodes.find((x) => x.id === p[1]);
            const code = target.routingProtocol === 'BGP' ? 'B' : target.routingProtocol === 'EIGRP' ? 'D' : target.routingProtocol === 'OSPF' ? 'O' : 'S';
            const ad = code === 'B' ? '20' : code === 'D' ? '90' : code === 'O' ? '110' : '1';
            return `${code}    ${n.ip}/24 [${ad}/${p.length - 1}] via ${nextHop?.ip ?? n.ip}`;
          }),
      ];
      setConsoleLog((prev) => [...prev.slice(-12), ...lines]);
      return;
    }

    const path = findPath(a.id, b.id, nodes, links);
    if (!path) {
      setConsoleLog((prev) => [
        ...prev.slice(-12),
        `[Simulated Output] ${a.name}> ${mode === 'ping' ? 'ping' : 'traceroute'} ${b.ip}`,
        `..... Destination host unreachable! Periksa status UP/DOWN interface dan link penghubung.`,
      ]);
      return;
    }

    if (mode === 'ping') {
      setConsoleLog((prev) => [
        ...prev.slice(-12),
        `[Simulated Output] ${a.name}> ping ${b.ip}`,
        `Sending 5, 100-byte ICMP Echos to ${b.ip}: !!!!!`,
        `Success rate is 100 percent (5/5), hops=${path.length - 1}, rtt avg=${Math.max(1, (path.length - 1) * 3)} ms`,
      ]);
    } else {
      const hops = path.slice(1).map((id, i) => {
        const hn = nodes.find((x) => x.id === id)!;
        return `  ${i + 1}  ${hn.ip} (${hn.name})  ${(i + 1) * 2} msec`;
      });
      setConsoleLog((prev) => [
        ...prev.slice(-12),
        `[Simulated Output] ${a.name}> traceroute ${b.ip}`,
        ...hops,
      ]);
    }
    onCompleteLab(presetId);
  };

  const nodeMap = Object.fromEntries(nodes.map((n) => [n.id, n]));

  return (
    <div className="space-y-5">
      {/* Preset Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {LAB_TOPOLOGY_PRESETS.map((p) => (
            <button
              key={p.id}
              onClick={() => loadPreset(p.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                presetId === p.id
                  ? 'bg-sky-500 border-sky-500 text-white'
                  : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-sky-500/60'
              }`}
            >
              {p.name} {completedLabs.includes(p.id) ? '✓' : ''}
            </button>
          ))}
        </div>

        <button
          onClick={() => setShowExternal((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300 hover:border-sky-500 cursor-pointer"
        >
          <Info className="w-3.5 h-3.5" />
          <span>Integrasi Emulator</span>
        </button>
      </div>

      {showExternal && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-3">
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Integrasi Simulator / Emulator Eksternal
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Kanvas di bawah adalah simulation engine internal untuk pembelajaran konsep & state jaringan (tidak menjalankan image Cisco IOS asli secara lokal). Untuk emulasi IOS nyata, gunakan platform berikut:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {EXTERNAL_LAB_PLATFORMS.map((pl) => (
              <div key={pl.name} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-1">
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {pl.name} · <span className="text-sky-500 font-normal">{pl.level}</span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">{pl.notes}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Main Split: Canvas + Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <section className="xl:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden flex flex-col">
          {/* Toolbar */}
          <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['router', 'l2switch', 'l3switch', 'pc', 'server', 'firewall', 'ap'] as LabNode['type'][]).map((t) => (
                <button
                  key={t}
                  onClick={() => handleAddNode(t)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[11px] font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>{NODE_STYLE[t].label}</span>
                </button>
              ))}
              <button
                onClick={() => setLinkModeFrom(linkModeFrom ? null : selectedId)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium cursor-pointer ${
                  linkModeFrom
                    ? 'bg-sky-500 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <Link2 className="w-3 h-3" />
                <span>{linkModeFrom ? 'Klik Target...' : 'Hubungkan'}</span>
              </button>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.1).toFixed(1))))} className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer" title="Zoom out">
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-[11px] font-mono tabular-nums w-10 text-center">{Math.round(zoom * 100)}%</span>
              <button onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.1).toFixed(1))))} className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer" title="Zoom in">
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Interactive SVG Canvas */}
          <div className="overflow-auto bg-slate-100/70 dark:bg-[#09101E] min-h-[360px]">
            <svg
              viewBox="0 0 720 360"
              className="w-full min-w-[600px] block transition-transform origin-top-left"
              style={{ transform: `scale(${zoom})` }}
            >
              <defs>
                <pattern id="labGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                  <path d="M 24 0 L 0 0 0 24" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-slate-300/60 dark:text-slate-800/80" />
                </pattern>
              </defs>
              <rect width="720" height="360" fill="url(#labGrid)" />

              {links.map((lk) => {
                const a = nodeMap[lk.from];
                const b = nodeMap[lk.to];
                if (!a || !b) return null;
                const active = lk.up && a.interfaceUp && b.interfaceUp;
                const mx = (a.x + b.x) / 2;
                const my = (a.y + b.y) / 2;
                return (
                  <g
                    key={lk.id}
                    className="cursor-pointer"
                    onClick={() => setLinks((prev) => prev.map((x) => (x.id === lk.id ? { ...x, up: !x.up } : x)))}
                  >
                    <line
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke={active ? (lk.trunk ? '#0ea5e9' : '#10b981') : '#ef4444'}
                      strokeWidth={lk.trunk ? 3 : 2}
                      strokeDasharray={active ? undefined : '5 5'}
                    />
                    <text
                      x={mx}
                      y={my - 6}
                      textAnchor="middle"
                      className="text-[9px] font-mono fill-slate-600 dark:fill-slate-400"
                    >
                      {lk.trunk ? `802.1Q (${lk.allowedVlans})` : `${lk.fromIntf}↔${lk.toIntf}`}
                    </text>
                  </g>
                );
              })}

              {nodes.map((node) => {
                const st = NODE_STYLE[node.type];
                const selected = node.id === selectedNode?.id;
                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x}, ${node.y})`}
                    className="cursor-pointer"
                    onClick={() => handleNodeClick(node)}
                  >
                    {selected && (
                      <circle r="31" fill="none" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4 3" />
                    )}
                    <rect
                      x="-25"
                      y="-18"
                      width="50"
                      height="36"
                      rx={node.type === 'router' || node.type === 'ap' ? 18 : 7}
                      fill={node.interfaceUp ? st.color : '#64748b'}
                      stroke={selected ? '#ffffff' : 'rgba(226,232,240,0.4)'}
                      strokeWidth={1.5}
                    />
                    <text textAnchor="middle" y={4} fill="#fff" className="text-[10px] font-mono font-semibold">
                      {st.label}
                    </text>
                    <text textAnchor="middle" y={34} className="text-[11px] font-semibold fill-slate-900 dark:fill-slate-100">
                      {node.name}
                    </text>
                    <text textAnchor="middle" y={46} className="text-[9.5px] font-mono fill-slate-500 dark:fill-slate-400">
                      {node.ip}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Diagnostic Console Output */}
          <div className="bg-[#070D19] border-t border-slate-800 p-4 font-mono text-xs text-emerald-300 space-y-1 max-h-40 overflow-y-auto">
            {consoleLog.map((line, i) => (
              <div key={i} className={line.includes('unreachable') ? 'text-rose-400' : ''}>
                {line}
              </div>
            ))}
          </div>
        </section>

        {/* Inspector & Connectivity Tester */}
        <aside className="xl:col-span-4 space-y-4">
          {selectedNode && (
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Inspeksi Perangkat</div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{selectedNode.name}</h3>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => updateSelected({ interfaceUp: !selectedNode.interfaceUp })}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                      selectedNode.interfaceUp
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                        : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    <Power className="w-3.5 h-3.5" />
                    <span>{selectedNode.interfaceUp ? 'UP' : 'DOWN'}</span>
                  </button>
                  <button
                    onClick={deleteSelected}
                    className="p-1.5 rounded-md text-slate-400 hover:text-rose-500 cursor-pointer"
                    title="Hapus perangkat"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="space-y-1">
                  <label className="text-slate-500">Hostname</label>
                  <input
                    value={selectedNode.name}
                    onChange={(e) => updateSelected({ name: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-500">VLAN</label>
                  <input
                    type="number"
                    value={selectedNode.vlan ?? 1}
                    onChange={(e) => updateSelected({ vlan: Number(e.target.value) })}
                    className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-500">IP Address</label>
                  <input
                    value={selectedNode.ip}
                    onChange={(e) => updateSelected({ ip: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-500">Subnet Mask</label>
                  <input
                    value={selectedNode.mask}
                    onChange={(e) => updateSelected({ mask: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1 text-xs">
                <label className="text-slate-500">Protokol Routing</label>
                <select
                  value={selectedNode.routingProtocol ?? 'None'}
                  onChange={(e) => updateSelected({ routingProtocol: e.target.value as LabNode['routingProtocol'] })}
                  className="w-full px-2.5 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"
                >
                  <option value="None">None (Layer 2 / Host)</option>
                  <option value="Static">Static Route</option>
                  <option value="OSPF">OSPF</option>
                  <option value="EIGRP">EIGRP</option>
                  <option value="BGP">BGP</option>
                </select>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Tip: Klik garis link pada kanvas untuk memutus/menyambung kabel secara simulasi.
              </p>
            </section>
          )}

          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Uji Konektivitas & Routing</h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="space-y-1">
                <label className="text-slate-500">Sumber</label>
                <select
                  value={srcNode}
                  onChange={(e) => setSrcNode(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                >
                  {nodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-slate-500">Tujuan</label>
                <select
                  value={dstNode}
                  onChange={(e) => setDstNode(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                >
                  {nodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => runTest('ping')}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-white text-xs font-semibold cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Ping</span>
              </button>
              <button
                onClick={() => runTest('trace')}
                className="flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:border-sky-500 cursor-pointer"
              >
                Traceroute
              </button>
              <button
                onClick={() => runTest('route')}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:border-sky-500 cursor-pointer"
              >
                Lihat Routing Table ({selectedNode?.name})
              </button>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
