import { useMemo, useState } from 'react';
import { CheckCircle2, Route } from 'lucide-react';

interface BgpPathAttr {
  name: string;
  neighbor: string;
  weight: number;
  localPref: number;
  locallyOriginated: boolean;
  asPathLen: number;
  origin: 'IGP' | 'EGP' | 'Incomplete';
  med: number;
  type: 'eBGP' | 'iBGP';
  igpMetric: number;
}

const ORIGIN_RANK: Record<BgpPathAttr['origin'], number> = { IGP: 1, EGP: 2, Incomplete: 3 };

function pickBgpBest(a: BgpPathAttr, b: BgpPathAttr) {
  if (a.weight !== b.weight) return { winner: a.weight > b.weight ? 'A' : 'B', rule: '1. Weight Tertinggi', detail: `Weight ${Math.max(a.weight, b.weight)} mengalahkan ${Math.min(a.weight, b.weight)} (berlaku lokal di satu router).` };
  if (a.localPref !== b.localPref) return { winner: a.localPref > b.localPref ? 'A' : 'B', rule: '2. Local Preference Tertinggi', detail: `Local Pref ${Math.max(a.localPref, b.localPref)} mengalahkan ${Math.min(a.localPref, b.localPref)} (outbound seluruh AS).` };
  if (a.locallyOriginated !== b.locallyOriginated) return { winner: a.locallyOriginated ? 'A' : 'B', rule: '3. Locally Originated', detail: 'Rute yang dibuat secara lokal (network/aggregate/redistribute) lebih diutamakan.' };
  if (a.asPathLen !== b.asPathLen) return { winner: a.asPathLen < b.asPathLen ? 'A' : 'B', rule: '4. AS-Path Terpendek', detail: `AS-Path length ${Math.min(a.asPathLen, b.asPathLen)} lebih pendek daripada ${Math.max(a.asPathLen, b.asPathLen)}.` };
  if (ORIGIN_RANK[a.origin] !== ORIGIN_RANK[b.origin]) return { winner: ORIGIN_RANK[a.origin] < ORIGIN_RANK[b.origin] ? 'A' : 'B', rule: '5. Origin Code Terendah (IGP < EGP < ?)', detail: `${a.origin} vs ${b.origin}.` };
  if (a.med !== b.med) return { winner: a.med < b.med ? 'A' : 'B', rule: '6. MED Terendah', detail: `MED ${Math.min(a.med, b.med)} menang (default hanya dibandingkan antar peer dari AS tetangga yang sama).` };
  if (a.type !== b.type) return { winner: a.type === 'eBGP' ? 'A' : 'B', rule: '7. eBGP Lebih Diutamakan dari iBGP', detail: 'Rute eksternal eBGP (AD 20) lebih dipilih daripada iBGP (AD 200).' };
  if (a.igpMetric !== b.igpMetric) return { winner: a.igpMetric < b.igpMetric ? 'A' : 'B', rule: '8. IGP Metric ke Next-Hop Terendah', detail: `IGP cost ${Math.min(a.igpMetric, b.igpMetric)} lebih kecil daripada ${Math.max(a.igpMetric, b.igpMetric)}.` };
  return { winner: 'TIE', rule: 'Tie (Kandidat BGP Multipath)', detail: 'Seluruh atribut utama seri — di Cisco IOS dapat dipecahkan oleh rute tertua atau Router ID terendah.' };
}

export function RoutingTrainerView() {
  const [tab, setTab] = useState<'bgp' | 'ospf' | 'ad'>('bgp');

  const [pathA, setPathA] = useState<BgpPathAttr>({
    name: 'ISP-A (AS 65100)',
    neighbor: '192.0.2.1',
    weight: 0,
    localPref: 100,
    locallyOriginated: false,
    asPathLen: 2,
    origin: 'IGP',
    med: 50,
    type: 'eBGP',
    igpMetric: 10,
  });

  const [pathB, setPathB] = useState<BgpPathAttr>({
    name: 'ISP-B (AS 65200)',
    neighbor: '192.0.2.5',
    weight: 0,
    localPref: 100,
    locallyOriginated: false,
    asPathLen: 3,
    origin: 'IGP',
    med: 20,
    type: 'eBGP',
    igpMetric: 20,
  });

  const bgpResult = useMemo(() => pickBgpBest(pathA, pathB), [pathA, pathB]);

  // OSPF Cost Lab
  const [costTop1, setCostTop1] = useState(10);
  const [costTop2, setCostTop2] = useState(10);
  const [costBot1, setCostBot1] = useState(25);
  const [topLinkUp, setTopLinkUp] = useState(true);

  const upperTotal = topLinkUp ? costTop1 + costTop2 : Infinity;
  const ospfWinner = upperTotal < costBot1 ? 'Jalur Atas (R1 → R2 → R3)' : upperTotal > costBot1 ? 'Jalur Bawah (R1 → R4 → R3)' : 'ECMP (Equal-Cost Multi-Path)';

  // AD vs LPM
  const adTable = [
    { proto: 'Connected', ad: 0, desc: 'Subnet terhubung langsung di interface UP/UP' },
    { proto: 'Static Route', ad: 1, desc: 'Rute manual administrator (default)' },
    { proto: 'eBGP', ad: 20, desc: 'Rute BGP antar Autonomous System berbeda' },
    { proto: 'EIGRP Internal', ad: 90, desc: 'Rute internal EIGRP' },
    { proto: 'OSPF', ad: 110, desc: 'Seluruh rute intra-area, inter-area, dan external OSPF' },
    { proto: 'IS-IS', ad: 115, desc: 'Link-state L1/L2 IS-IS' },
    { proto: 'RIPv2', ad: 120, desc: 'Distance-vector hop-count' },
    { proto: 'EIGRP External', ad: 170, desc: 'Rute hasil redistribusi ke EIGRP' },
    { proto: 'iBGP', ad: 200, desc: 'Rute BGP internal satu Autonomous System' },
  ];

  const renderPathEditor = (path: BgpPathAttr, setPath: (p: BgpPathAttr) => void, isWinner: boolean) => (
    <div
      className={`rounded-xl border p-5 space-y-4 ${
        isWinner
          ? 'border-emerald-500/70 bg-emerald-500/5 dark:bg-emerald-500/10'
          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{path.name}</div>
          <div className="text-xs font-mono text-slate-500 dark:text-slate-400">Next-Hop: {path.neighbor}</div>
        </div>
        {isWinner && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
            Best Path
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 text-xs">
        <label className="space-y-1">
          <span className="text-slate-500">Weight (↑)</span>
          <input
            type="number"
            value={path.weight}
            onChange={(e) => setPath({ ...path, weight: Number(e.target.value) })}
            className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono"
          />
        </label>
        <label className="space-y-1">
          <span className="text-slate-500">Local Pref (↑)</span>
          <input
            type="number"
            value={path.localPref}
            onChange={(e) => setPath({ ...path, localPref: Number(e.target.value) })}
            className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono"
          />
        </label>
        <label className="space-y-1">
          <span className="text-slate-500">AS-Path Len (↓)</span>
          <input
            type="number"
            min={0}
            value={path.asPathLen}
            onChange={(e) => setPath({ ...path, asPathLen: Number(e.target.value) })}
            className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono"
          />
        </label>
        <label className="space-y-1">
          <span className="text-slate-500">MED (↓)</span>
          <input
            type="number"
            min={0}
            value={path.med}
            onChange={(e) => setPath({ ...path, med: Number(e.target.value) })}
            className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono"
          />
        </label>
        <label className="space-y-1">
          <span className="text-slate-500">Origin</span>
          <select
            value={path.origin}
            onChange={(e) => setPath({ ...path, origin: e.target.value as BgpPathAttr['origin'] })}
            className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono"
          >
            <option value="IGP">IGP (i)</option>
            <option value="EGP">EGP (e)</option>
            <option value="Incomplete">Incomplete (?)</option>
          </select>
        </label>
        <label className="space-y-1">
          <span className="text-slate-500">Tipe Sesi</span>
          <select
            value={path.type}
            onChange={(e) => setPath({ ...path, type: e.target.value as BgpPathAttr['type'] })}
            className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono"
          >
            <option value="eBGP">eBGP</option>
            <option value="iBGP">iBGP</option>
          </select>
        </label>
        <label className="space-y-1">
          <span className="text-slate-500">IGP Metric (↓)</span>
          <input
            type="number"
            min={0}
            value={path.igpMetric}
            onChange={(e) => setPath({ ...path, igpMetric: Number(e.target.value) })}
            className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono"
          />
        </label>
        <label className="flex items-center gap-2 pt-5 cursor-pointer">
          <input
            type="checkbox"
            checked={path.locallyOriginated}
            onChange={(e) => setPath({ ...path, locallyOriginated: e.target.checked })}
            className="accent-sky-500"
          />
          <span className="text-slate-700 dark:text-slate-300">Locally Originated</span>
        </label>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/80 w-fit">
        {[
          { id: 'bgp', label: 'BGP Best-Path Simulator' },
          { id: 'ospf', label: 'OSPF SPF Cost Visualizer' },
          { id: 'ad', label: 'AD & Referensi Protokol' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium cursor-pointer whitespace-nowrap ${
              tab === t.id
                ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'bgp' && (
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Tie-Breaker Penentu (Cisco IOS/IOS-XE Behavior)
              </div>
              <div className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {bgpResult.winner === 'TIE'
                  ? 'Seri — Kandidat Multipath'
                  : `Pemenang: ${bgpResult.winner === 'A' ? pathA.name : pathB.name} via ${bgpResult.rule}`}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">{bgpResult.detail}</p>
            </div>
            <Route className="w-7 h-7 text-sky-500 shrink-0" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {renderPathEditor(pathA, setPathA, bgpResult.winner === 'A')}
            {renderPathEditor(pathB, setPathB, bgpResult.winner === 'B')}
          </div>

          <pre className="p-4 rounded-xl bg-[#070D19] border border-slate-800 font-mono text-xs text-emerald-300 overflow-x-auto leading-relaxed">
{`[Simulated Output] R1# show ip bgp 198.51.100.0/24
   Network          Next Hop         Metric LocPrf Weight Path
${bgpResult.winner === 'A' ? '*>' : '* '} 198.51.100.0/24  ${pathA.neighbor.padEnd(15)} ${String(pathA.med).padStart(6)} ${String(pathA.localPref).padStart(6)} ${String(pathA.weight).padStart(6)} ${'65100 '.repeat(Math.max(1, pathA.asPathLen)).trim()} ${pathA.origin === 'IGP' ? 'i' : pathA.origin === 'EGP' ? 'e' : '?'}
${bgpResult.winner === 'B' ? '*>' : '* '}                  ${pathB.neighbor.padEnd(15)} ${String(pathB.med).padStart(6)} ${String(pathB.localPref).padStart(6)} ${String(pathB.weight).padStart(6)} ${'65200 '.repeat(Math.max(1, pathB.asPathLen)).trim()} ${pathB.origin === 'IGP' ? 'i' : pathB.origin === 'EGP' ? 'e' : '?'}`}
          </pre>
        </div>
      )}

      {tab === 'ospf' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <section className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-4">
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Visualisasi Jalur Terpendek SPF (Dijkstra)
            </div>
            <svg viewBox="0 0 600 220" className="w-full rounded-lg bg-slate-100/70 dark:bg-[#09101E]">
              <line
                x1="80" y1="110" x2="300" y2="55"
                stroke={!topLinkUp ? '#ef4444' : ospfWinner.includes('Atas') || ospfWinner.includes('ECMP') ? '#10b981' : '#64748b'}
                strokeWidth={ospfWinner.includes('Atas') || ospfWinner.includes('ECMP') ? 3.5 : 2}
                strokeDasharray={topLinkUp ? undefined : '6 5'}
              />
              <line
                x1="300" y1="55" x2="520" y2="110"
                stroke={!topLinkUp ? '#ef4444' : ospfWinner.includes('Atas') || ospfWinner.includes('ECMP') ? '#10b981' : '#64748b'}
                strokeWidth={ospfWinner.includes('Atas') || ospfWinner.includes('ECMP') ? 3.5 : 2}
                strokeDasharray={topLinkUp ? undefined : '6 5'}
              />
              <line
                x1="80" y1="110" x2="300" y2="170"
                stroke={ospfWinner.includes('Bawah') || ospfWinner.includes('ECMP') ? '#0ea5e9' : '#64748b'}
                strokeWidth={ospfWinner.includes('Bawah') || ospfWinner.includes('ECMP') ? 3.5 : 2}
              />
              <line
                x1="300" y1="170" x2="520" y2="110"
                stroke={ospfWinner.includes('Bawah') || ospfWinner.includes('ECMP') ? '#0ea5e9' : '#64748b'}
                strokeWidth={ospfWinner.includes('Bawah') || ospfWinner.includes('ECMP') ? 3.5 : 2}
              />

              <text x="175" y="68" className="text-[11px] font-mono fill-slate-700 dark:fill-slate-300">Cost {costTop1}</text>
              <text x="395" y="68" className="text-[11px] font-mono fill-slate-700 dark:fill-slate-300">Cost {costTop2}</text>
              <text x="275" y="198" className="text-[11px] font-mono fill-slate-700 dark:fill-slate-300">Total Bawah: {costBot1}</text>

              {[
                { x: 80, y: 110, label: 'R1' },
                { x: 300, y: 55, label: 'R2' },
                { x: 300, y: 170, label: 'R4' },
                { x: 520, y: 110, label: 'R3' },
              ].map((n) => (
                <g key={n.label} transform={`translate(${n.x},${n.y})`}>
                  <circle r="20" fill="#0284c7" />
                  <text textAnchor="middle" y="4" fill="#fff" className="text-[11px] font-mono font-semibold">{n.label}</text>
                </g>
              ))}
            </svg>
            <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Jalur Terpilih di RIB R1 menuju R3:{' '}
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">{ospfWinner}</span>
            </div>
          </section>

          <aside className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-5">
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span>Cost R1 → R2</span>
                <span className="font-mono font-semibold tabular-nums">{costTop1}</span>
              </div>
              <input type="range" min={1} max={100} value={costTop1} onChange={(e) => setCostTop1(Number(e.target.value))} className="w-full accent-sky-500" />
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span>Cost R2 → R3</span>
                <span className="font-mono font-semibold tabular-nums">{costTop2}</span>
              </div>
              <input type="range" min={1} max={100} value={costTop2} onChange={(e) => setCostTop2(Number(e.target.value))} className="w-full accent-sky-500" />
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span>Total Cost Jalur Bawah (R1 → R4 → R3)</span>
                <span className="font-mono font-semibold tabular-nums">{costBot1}</span>
              </div>
              <input type="range" min={1} max={100} value={costBot1} onChange={(e) => setCostBot1(Number(e.target.value))} className="w-full accent-sky-500" />
            </div>
            <button
              onClick={() => setTopLinkUp((u) => !u)}
              className={`w-full py-2.5 rounded-lg text-xs font-semibold cursor-pointer ${
                topLinkUp
                  ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30'
                  : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
              }`}
            >
              {topLinkUp ? 'Simulasikan Link Putus (Jalur Atas)' : 'Pulihkan Link Jalur Atas'}
            </button>
          </aside>
        </div>
      )}

      {tab === 'ad' && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
          <div className="p-5 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Tabel Default Administrative Distance (Cisco IOS/IOS-XE)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Ingat: Longest Prefix Match selalu dievaluasi sebelum AD. AD hanya dipakai ketika dua protokol berbeda menawarkan prefix yang persis sama.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-5 font-semibold">Sumber Rute / Protokol</th>
                  <th className="py-2.5 px-4 font-semibold text-right">AD Default</th>
                  <th className="py-2.5 px-5 font-semibold">Keterangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {adTable.map((row) => (
                  <tr key={row.proto} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 px-5 font-medium text-slate-900 dark:text-slate-100">{row.proto}</td>
                    <td className="py-2.5 px-4 font-mono tabular-nums text-right text-sky-600 dark:text-sky-400 font-semibold">{row.ad}</td>
                    <td className="py-2.5 px-5 text-slate-600 dark:text-slate-400">{row.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
