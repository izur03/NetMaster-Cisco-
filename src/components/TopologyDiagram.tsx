import { TopologyLinkVisual, TopologyNodeVisual } from '../types';

interface TopologyDiagramProps {
  title?: string;
  caption?: string;
  nodes: TopologyNodeVisual[];
  links: TopologyLinkVisual[];
  height?: number;
}

const NODE_META: Record<TopologyNodeVisual['type'], { shape: 'circle' | 'rect' | 'cloud'; tag: string; fill: string }> = {
  router: { shape: 'circle', tag: 'RTR', fill: '#0284c7' },
  l2switch: { shape: 'rect', tag: 'L2', fill: '#0f766e' },
  l3switch: { shape: 'rect', tag: 'L3', fill: '#0369a1' },
  pc: { shape: 'rect', tag: 'PC', fill: '#475569' },
  server: { shape: 'rect', tag: 'SRV', fill: '#334155' },
  firewall: { shape: 'rect', tag: 'FW', fill: '#b45309' },
  cloud: { shape: 'cloud', tag: 'WAN', fill: '#4f46e5' },
  ap: { shape: 'circle', tag: 'AP', fill: '#0d9488' },
};

export function TopologyDiagram({ title, caption, nodes, links, height = 240 }: TopologyDiagramProps) {
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));

  return (
    <figure className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-[#0D1526] overflow-hidden">
      {title && (
        <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{title}</span>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">Diagram Konseptual</span>
        </div>
      )}
      <div className="w-full overflow-x-auto">
        <svg viewBox="0 0 720 260" className="w-full min-w-[460px] block" style={{ maxHeight: height }}>
          <defs>
            <pattern id="netGrid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-slate-300/60 dark:text-slate-800/80" />
            </pattern>
          </defs>
          <rect width="720" height="260" fill="url(#netGrid)" />

          {links.map((lk, idx) => {
            const a = byId[lk.from];
            const b = byId[lk.to];
            if (!a || !b) return null;
            const mx = (a.x + b.x) / 2;
            const my = (a.y + b.y) / 2;
            return (
              <g key={`${lk.from}-${lk.to}-${idx}`}>
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={lk.highlight ? '#0ea5e9' : '#64748b'}
                  strokeWidth={lk.highlight ? 2.4 : 1.75}
                  strokeDasharray={lk.dashed ? '6 5' : undefined}
                />
                {lk.label && (
                  <g transform={`translate(${mx}, ${my - 9})`}>
                    <rect
                      x={-Math.max(30, lk.label.length * 3.4 + 8)}
                      y={-9}
                      width={Math.max(60, lk.label.length * 6.8 + 16)}
                      height={17}
                      rx={4}
                      className="fill-white/95 dark:fill-slate-900/95 stroke-slate-300 dark:stroke-slate-700"
                      strokeWidth={0.75}
                    />
                    <text
                      textAnchor="middle"
                      y={3}
                      className={`text-[9.5px] font-mono ${lk.highlight ? 'fill-sky-600 dark:fill-sky-400 font-semibold' : 'fill-slate-600 dark:fill-slate-300'}`}
                    >
                      {lk.label}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {nodes.map((node) => {
            const meta = NODE_META[node.type];
            return (
              <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                {meta.shape === 'circle' ? (
                  <circle r="21" fill={meta.fill} stroke="#e2e8f0" strokeOpacity={0.35} strokeWidth={1.5} />
                ) : meta.shape === 'cloud' ? (
                  <ellipse rx="30" ry="20" fill={meta.fill} stroke="#e2e8f0" strokeOpacity={0.35} strokeWidth={1.5} />
                ) : (
                  <rect x="-24" y="-16" width="48" height="32" rx="6" fill={meta.fill} stroke="#e2e8f0" strokeOpacity={0.35} strokeWidth={1.5} />
                )}
                <text textAnchor="middle" y={4} fill="#ffffff" className="text-[10px] font-mono font-semibold">
                  {meta.tag}
                </text>
                <text textAnchor="middle" y={36} className="text-[11px] font-semibold fill-slate-900 dark:fill-slate-100">
                  {node.label}
                </text>
                {node.sublabel && (
                  <text textAnchor="middle" y={49} className="text-[9.5px] font-mono fill-slate-500 dark:fill-slate-400">
                    {node.sublabel}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
      {caption && (
        <figcaption className="px-4 py-2 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
