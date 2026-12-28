import { useMemo, useState } from 'react';
import { Calculator, CheckCircle2, RefreshCw, XCircle } from 'lucide-react';

function ipToInt(ip: string): number | null {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) return null;
  let val = 0;
  for (const p of parts) {
    if (!/^\d+$/.test(p)) return null;
    const n = Number(p);
    if (n < 0 || n > 255) return null;
    val = (val << 8) | n;
  }
  return val >>> 0;
}

function intToIp(num: number): string {
  return [(num >>> 24) & 255, (num >>> 16) & 255, (num >>> 8) & 255, num & 255].join('.');
}

function intToBin(num: number): string {
  return [
    ((num >>> 24) & 255).toString(2).padStart(8, '0'),
    ((num >>> 16) & 255).toString(2).padStart(8, '0'),
    ((num >>> 8) & 255).toString(2).padStart(8, '0'),
    (num & 255).toString(2).padStart(8, '0'),
  ].join('.');
}

function calcSubnet(ipStr: string, cidr: number) {
  const ipNum = ipToInt(ipStr) ?? ipToInt('192.168.10.42')!;
  const safeCidr = Math.min(32, Math.max(0, cidr));
  const maskNum = safeCidr === 0 ? 0 : (~0 << (32 - safeCidr)) >>> 0;
  const wildcardNum = (~maskNum) >>> 0;
  const networkNum = (ipNum & maskNum) >>> 0;
  const broadcastNum = (networkNum | wildcardNum) >>> 0;
  const totalAddrs = Math.pow(2, 32 - safeCidr);
  const usable = safeCidr === 32 ? 1 : safeCidr === 31 ? 2 : Math.max(0, totalAddrs - 2);
  const firstUsable = safeCidr >= 31 ? networkNum : networkNum + 1;
  const lastUsable = safeCidr >= 31 ? broadcastNum : broadcastNum - 1;

  return {
    ip: intToIp(ipNum),
    cidr: safeCidr,
    mask: intToIp(maskNum),
    maskBin: intToBin(maskNum),
    wildcard: intToIp(wildcardNum),
    network: intToIp(networkNum),
    networkBin: intToBin(networkNum),
    broadcast: intToIp(broadcastNum),
    firstUsable: intToIp(firstUsable),
    lastUsable: intToIp(lastUsable),
    totalAddrs,
    usable,
  };
}

function expandIpv6(addr: string): string {
  const clean = addr.trim().toLowerCase();
  if (!clean.includes(':')) return 'Format IPv6 tidak valid';
  const parts = clean.split('::');
  if (parts.length > 2) return 'Maksimal satu "::" diperbolehkan';
  const left = parts[0] ? parts[0].split(':') : [];
  const right = parts.length === 2 && parts[1] ? parts[1].split(':') : [];
  const missing = 8 - (left.length + right.length);
  if (missing < 0) return 'Jumlah hextet melebihi 8';
  const full = [...left, ...Array(missing).fill('0'), ...right].map((h) => h.padStart(4, '0'));
  return full.join(':');
}

function compressIpv6(full: string): string {
  if (!full.includes(':') || full.includes('tidak valid') || full.includes('Maksimal')) return full;
  const trimmed = full.split(':').map((h) => h.replace(/^0+/, '') || '0');
  let bestStart = -1;
  let bestLen = 0;
  let curStart = -1;
  let curLen = 0;
  trimmed.forEach((h, i) => {
    if (h === '0') {
      if (curStart === -1) curStart = i;
      curLen++;
      if (curLen > bestLen) {
        bestLen = curLen;
        bestStart = curStart;
      }
    } else {
      curStart = -1;
      curLen = 0;
    }
  });
  if (bestLen < 2) return trimmed.join(':');
  const before = trimmed.slice(0, bestStart).join(':');
  const after = trimmed.slice(bestStart + bestLen).join(':');
  return `${before}::${after}`;
}

type DiffLevel = 'Easy' | 'Medium' | 'Hard' | 'CCNA' | 'CCNP' | 'CCIE';

interface PracticeQ {
  ip: string;
  cidr: number;
  ask: 'network' | 'broadcast' | 'usable' | 'wildcard';
  answer: string;
  explanation: string;
}

function generateQuiz(level: DiffLevel): PracticeQ {
  const ranges: Record<DiffLevel, [number, number]> = {
    Easy: [24, 28],
    Medium: [22, 29],
    Hard: [17, 30],
    CCNA: [23, 30],
    CCNP: [18, 30],
    CCIE: [14, 31],
  };
  const [minC, maxC] = ranges[level];
  const cidr = minC + Math.floor(Math.random() * (maxC - minC + 1));
  const o1 = level === 'Easy' ? 192 : level === 'Medium' ? 172 : 10;
  const o2 = o1 === 192 ? 168 : 16 + Math.floor(Math.random() * 16);
  const o3 = Math.floor(Math.random() * 255);
  const o4 = 1 + Math.floor(Math.random() * 253);
  const res = calcSubnet(`${o1}.${o2}.${o3}.${o4}`, cidr);
  const asks: PracticeQ['ask'][] = ['network', 'broadcast', 'usable', 'wildcard'];
  const ask = asks[Math.floor(Math.random() * asks.length)];
  const answer =
    ask === 'network' ? res.network : ask === 'broadcast' ? res.broadcast : ask === 'wildcard' ? res.wildcard : String(res.usable);
  const explanation = `/${cidr} memiliki mask ${res.mask} dan wildcard ${res.wildcard}. Block size berada pada kelipatan ${cidr >= 24 ? Math.pow(2, 32 - cidr) : Math.pow(2, 24 - cidr)}. Network = ${res.network}, Broadcast = ${res.broadcast}, Usable Hosts = ${res.usable}.`;
  return { ip: res.ip, cidr, ask, answer, explanation };
}

export function SubnettingView() {
  const [tab, setTab] = useState<'calc' | 'vlsm' | 'ipv6' | 'practice'>('calc');
  const [ipInput, setIpInput] = useState('192.168.10.42');
  const [cidr, setCidr] = useState(26);

  // VLSM
  const [vlsmBase, setVlsmBase] = useState('10.10.0.0');
  const [vlsmCidr, setVlsmCidr] = useState(22);
  const [vlsmNeeds, setVlsmNeeds] = useState('LAN_HQ:200, Branch_A:60, Branch_B:25, WAN_Link:2');

  // IPv6
  const [v6Input, setV6Input] = useState('2001:0db8:0000:0000:0000:ff00:0042:8329');

  // Practice
  const [difficulty, setDifficulty] = useState<DiffLevel>('CCNA');
  const [question, setQuestion] = useState<PracticeQ>(() => generateQuiz('CCNA'));
  const [userAns, setUserAns] = useState('');
  const [checked, setChecked] = useState<null | boolean>(null);
  const [score, setScore] = useState({ right: 0, total: 0 });

  const info = useMemo(() => calcSubnet(ipInput, cidr), [ipInput, cidr]);

  const vlsmRows = useMemo(() => {
    const baseNet = calcSubnet(vlsmBase, vlsmCidr);
    let cursor = ipToInt(baseNet.network) ?? 0;
    const endLimit = ipToInt(baseNet.broadcast) ?? 0;

    const reqs = vlsmNeeds
      .split(',')
      .map((item) => {
        const [namePart, countPart] = item.split(':');
        const hosts = Number((countPart ?? namePart).trim());
        const name = countPart ? namePart.trim() : `Subnet_${hosts}`;
        return { name, hosts: isFinite(hosts) && hosts > 0 ? Math.floor(hosts) : 0 };
      })
      .filter((r) => r.hosts > 0)
      .sort((a, b) => b.hosts - a.hosts);

    return reqs.map((req) => {
      let hostBits = 0;
      while (Math.pow(2, hostBits) - 2 < req.hosts) hostBits++;
      const subCidr = 32 - hostBits;
      const size = Math.pow(2, hostBits);
      const start = cursor;
      const res = calcSubnet(intToIp(start), subCidr);
      const overflow = start + size - 1 > endLimit;
      cursor += size;
      return { ...req, ...res, overflow };
    });
  }, [vlsmBase, vlsmCidr, vlsmNeeds]);

  const expandedV6 = useMemo(() => expandIpv6(v6Input), [v6Input]);
  const compressedV6 = useMemo(() => compressIpv6(expandedV6), [expandedV6]);

  const checkAnswer = () => {
    const ok = userAns.trim() === question.answer;
    setChecked(ok);
    setScore((prev) => ({ right: prev.right + (ok ? 1 : 0), total: prev.total + 1 }));
  };

  const nextQuestion = (lvl = difficulty) => {
    setQuestion(generateQuiz(lvl));
    setUserAns('');
    setChecked(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/80 w-fit">
        {[
          { id: 'calc', label: 'IPv4 Calculator' },
          { id: 'vlsm', label: 'VLSM Planner' },
          { id: 'ipv6', label: 'IPv6 Prefix' },
          { id: 'practice', label: 'Latihan Otomatis' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              tab === t.id
                ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'calc' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 sm:p-6 space-y-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <Calculator className="w-4 h-4 text-sky-500" />
              <span>Input Alamat IPv4 & Prefix</span>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Alamat IPv4</label>
              <input
                type="text"
                value={ipInput}
                onChange={(e) => setIpInput(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-500"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label className="font-medium text-slate-600 dark:text-slate-400">CIDR Prefix Length</label>
                <span className="font-mono font-semibold text-sky-600 dark:text-sky-400 tabular-nums">/{cidr}</span>
              </div>
              <input
                type="range"
                min={8}
                max={32}
                value={cidr}
                onChange={(e) => setCidr(Number(e.target.value))}
                className="w-full accent-sky-500 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-mono text-slate-400">
                <span>/8</span>
                <span>/16</span>
                <span>/24</span>
                <span>/30</span>
                <span>/32</span>
              </div>
            </div>
          </section>

          <section className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 sm:p-6 space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {[
                { label: 'Network Address', value: `${info.network}/${info.cidr}` },
                { label: 'Broadcast Address', value: info.broadcast },
                { label: 'Subnet Mask', value: info.mask },
                { label: 'Wildcard Mask', value: info.wildcard },
                { label: 'First Usable IP', value: info.firstUsable },
                { label: 'Last Usable IP', value: info.lastUsable },
                { label: 'Total Addresses', value: info.totalAddrs.toLocaleString() },
                { label: 'Usable Hosts', value: info.usable.toLocaleString() },
                { label: 'Host Bits', value: `${32 - info.cidr} bit` },
              ].map((item) => (
                <div key={item.label} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">{item.label}</div>
                  <div className="text-xs sm:text-sm font-mono font-semibold text-slate-900 dark:text-slate-100 mt-1 tabular-nums">
                    {item.value}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">Representasi Biner 32-Bit</div>
              <div className="space-y-1.5 font-mono text-xs overflow-x-auto">
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">Network:</span>
                  <span className="text-sky-600 dark:text-sky-400">{info.networkBin}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">Mask:</span>
                  <span className="text-slate-700 dark:text-slate-300">{info.maskBin}</span>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {tab === 'vlsm' && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-3 space-y-1.5">
              <label className="text-xs text-slate-500 dark:text-slate-400">Blok Jaringan Induk</label>
              <input
                value={vlsmBase}
                onChange={(e) => setVlsmBase(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono text-xs"
              />
            </div>
            <div className="md:col-span-2 space-y-1.5">
              <label className="text-xs text-slate-500 dark:text-slate-400">Prefix (/n)</label>
              <input
                type="number"
                min={8}
                max={30}
                value={vlsmCidr}
                onChange={(e) => setVlsmCidr(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono text-xs"
              />
            </div>
            <div className="md:col-span-7 space-y-1.5">
              <label className="text-xs text-slate-500 dark:text-slate-400">Kebutuhan Host (format: Nama:Jumlah, pisahkan koma)</label>
              <input
                value={vlsmNeeds}
                onChange={(e) => setVlsmNeeds(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono text-xs"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono tabular-nums">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 pr-4 font-sans font-semibold">Segmen</th>
                  <th className="py-2.5 px-3 font-sans font-semibold text-right">Butuh</th>
                  <th className="py-2.5 px-3 font-sans font-semibold text-right">Usable</th>
                  <th className="py-2.5 px-3 font-sans font-semibold">Network/CIDR</th>
                  <th className="py-2.5 px-3 font-sans font-semibold">Range Usable</th>
                  <th className="py-2.5 pl-3 font-sans font-semibold">Broadcast</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {vlsmRows.map((row) => (
                  <tr key={row.name} className={row.overflow ? 'text-rose-500' : 'text-slate-800 dark:text-slate-200'}>
                    <td className="py-2.5 pr-4 font-sans font-medium">{row.name}</td>
                    <td className="py-2.5 px-3 text-right">{row.hosts}</td>
                    <td className="py-2.5 px-3 text-right">{row.usable}</td>
                    <td className="py-2.5 px-3 text-sky-600 dark:text-sky-400 font-semibold">{row.network}/{row.cidr}</td>
                    <td className="py-2.5 px-3">{row.firstUsable} – {row.lastUsable}</td>
                    <td className="py-2.5 pl-3">{row.broadcast} {row.overflow ? '(Melebihi blok!)' : ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'ipv6' && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 sm:p-6 space-y-5 max-w-3xl">
          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Masukkan Alamat IPv6</label>
            <input
              value={v6Input}
              onChange={(e) => setV6Input(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono text-sm"
            />
          </div>
          <div className="grid grid-cols-1 gap-4">
            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Expanded Form (128-bit penuh)</div>
              <div className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 break-all">{expandedV6}</div>
            </div>
            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Compressed Form (RFC 5952)</div>
              <div className="font-mono text-sm font-semibold text-sky-600 dark:text-sky-400 break-all">{compressedV6}</div>
            </div>
          </div>
        </section>
      )}

      {tab === 'practice' && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 sm:p-6 space-y-5 max-w-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1">
              {(['Easy', 'Medium', 'Hard', 'CCNA', 'CCNP', 'CCIE'] as DiffLevel[]).map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => {
                    setDifficulty(lvl);
                    nextQuestion(lvl);
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer ${
                    difficulty === lvl
                      ? 'bg-sky-500 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              Skor: {score.right}/{score.total}
            </span>
          </div>

          <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="text-xs text-slate-500 dark:text-slate-400">Mode {difficulty}</div>
            <div className="text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100">
              Tentukan{' '}
              <span className="font-semibold text-sky-600 dark:text-sky-400">
                {question.ask === 'network'
                  ? 'Network Address'
                  : question.ask === 'broadcast'
                    ? 'Broadcast Address'
                    : question.ask === 'wildcard'
                      ? 'Wildcard Mask'
                      : 'Jumlah Usable Host'}
              </span>{' '}
              untuk alamat{' '}
              <span className="font-mono font-semibold">
                {question.ip}/{question.cidr}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              value={userAns}
              onChange={(e) => setUserAns(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && checked === null && checkAnswer()}
              placeholder={question.ask === 'usable' ? 'Contoh: 62' : 'Contoh: 192.168.10.0'}
              className="flex-1 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm focus:outline-none focus:border-sky-500"
            />
            {checked === null ? (
              <button
                onClick={checkAnswer}
                className="px-5 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
              >
                Periksa
              </button>
            ) : (
              <button
                onClick={() => nextQuestion()}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-sm font-semibold cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Soal Berikutnya</span>
              </button>
            )}
          </div>

          {checked !== null && (
            <div
              className={`p-4 rounded-lg border text-xs leading-relaxed space-y-1.5 ${
                checked
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300'
              }`}
            >
              <div className="flex items-center gap-2 font-semibold">
                {checked ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                <span>{checked ? 'Jawaban Benar!' : `Belum tepat. Jawaban benar: ${question.answer}`}</span>
              </div>
              <p className="text-slate-700 dark:text-slate-300">{question.explanation}</p>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
