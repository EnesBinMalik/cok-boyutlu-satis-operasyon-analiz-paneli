import React, { useMemo, useState } from 'react';
import {
  SalesRecord,
  formatNumber,
  formatPercent,
  formatTRY,
} from '../data/salesData';

type ParetoDimension = 'Urun' | 'Sehir_Bolge' | 'Kategori' | 'Temsilci';
type ParetoMetric = 'Gerceklesen_Net_Ciro' | 'Net_Kar' | 'Adet';

interface ParetoRow {
  label: string;
  subLabel?: string;
  value: number;
  share: number;
  cumulativeShare: number;
  abcClass: 'A' | 'B' | 'C';
  orderCount: number;
}

export const ParetoAbcView: React.FC<{ records: SalesRecord[] }> = ({ records }) => {
  const [dimension, setDimension] = useState<ParetoDimension>('Urun');
  const [metric, setMetric] = useState<ParetoMetric>('Gerceklesen_Net_Ciro');
  const [cutoffA, setCutoffA] = useState<number>(80);
  const [cutoffB, setCutoffB] = useState<number>(95);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const isCurrency = metric !== 'Adet';

  const paretoData = useMemo(() => {
    const completed = records.filter((r) => r.Durum === 'Tamamlandı');
    const map = new Map<string, { value: number; count: number; subLabel?: string }>();

    for (const r of completed) {
      const key = r[dimension];
      const existing = map.get(key) || {
        value: 0,
        count: 0,
        subLabel: dimension === 'Urun' ? r.Kategori : undefined,
      };
      existing.value += r[metric];
      existing.count += 1;
      map.set(key, existing);
    }

    const sorted = Array.from(map.entries())
      .map(([label, d]) => ({ label, ...d }))
      .sort((a, b) => b.value - a.value);

    const total = sorted.reduce((acc, item) => acc + Math.max(0, item.value), 0);

    let running = 0;
    const rows: ParetoRow[] = sorted.map((item) => {
      const val = Math.max(0, item.value);
      const share = total > 0 ? val / total : 0;
      const prevCum = running;
      running += share;
      const cumulativeShare = Math.min(1, running);

      // Classify based on cumulative curve crossing threshold (prevCum keeps first item in A if > cutoffA)
      let abcClass: 'A' | 'B' | 'C' = 'C';
      if (prevCum < cutoffA / 100) {
        abcClass = 'A';
      } else if (prevCum < cutoffB / 100) {
        abcClass = 'B';
      }

      return {
        label: item.label,
        subLabel: item.subLabel,
        value: item.value,
        share,
        cumulativeShare,
        abcClass,
        orderCount: item.count,
      };
    });

    const summary = {
      A: rows.filter((r) => r.abcClass === 'A'),
      B: rows.filter((r) => r.abcClass === 'B'),
      C: rows.filter((r) => r.abcClass === 'C'),
      total,
    };

    return { rows, summary };
  }, [records, dimension, metric, cutoffA, cutoffB]);

  const { rows, summary } = paretoData;

  // SVG Pareto Chart geometry
  const width = 760;
  const height = 260;
  const padL = 62;
  const padR = 46;
  const padT = 22;
  const padB = 46;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const maxVal = Math.max(...rows.map((r) => r.value), 1);
  const slotW = rows.length > 0 ? plotW / rows.length : plotW;
  const barW = Math.min(36, Math.max(10, slotW * 0.62));

  const cumLinePoints = rows
    .map((r, i) => {
      const x = padL + i * slotW + slotW / 2;
      const y = padT + plotH * (1 - r.cumulativeShare);
      return `${x},${y}`;
    })
    .join(' ');

  const hovered = hoveredIdx !== null ? rows[hoveredIdx] : null;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 space-y-6">
      {/* Control Header */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs text-slate-500">
              80/20 Yoğunlaşma Analizi · Sadece &quot;Tamamlandı&quot; İşlemler
            </p>
            <h1 className="mt-0.5 text-xl font-bold text-slate-900">
              Pareto &amp; ABC Segmentasyon Analizi
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 rounded-md bg-slate-100 p-1">
              {(
                [
                  { id: 'Urun', label: 'Ürünler' },
                  { id: 'Sehir_Bolge', label: 'Bölgeler' },
                  { id: 'Kategori', label: 'Kategoriler' },
                  { id: 'Temsilci', label: 'Temsilciler' },
                ] as const
              ).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDimension(d.id)}
                  className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    dimension === d.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 rounded-md bg-slate-100 p-1">
              {(
                [
                  { id: 'Gerceklesen_Net_Ciro', label: 'Net Ciro' },
                  { id: 'Net_Kar', label: 'Net Kâr' },
                  { id: 'Adet', label: 'Satış Adedi' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMetric(m.id)}
                  className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    metric === m.id
                      ? 'bg-emerald-700 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Threshold Controls */}
        <div className="mt-4 grid grid-cols-1 gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-medium text-slate-700">A Sınıfı Eşiği (Kümülatif %)</span>
              <span className="font-mono font-semibold text-emerald-700 tabular-nums">%{cutoffA}</span>
            </div>
            <input
              type="range"
              min={60}
              max={88}
              step={1}
              value={cutoffA}
              onChange={(e) => {
                const v = Number(e.target.value);
                setCutoffA(v);
                if (v >= cutoffB) setCutoffB(Math.min(98, v + 5));
              }}
              className="w-full accent-emerald-700 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-medium text-slate-700">B Sınıfı Eşiği (Kümülatif %)</span>
              <span className="font-mono font-semibold text-amber-700 tabular-nums">%{cutoffB}</span>
            </div>
            <input
              type="range"
              min={85}
              max={98}
              step={1}
              value={cutoffB}
              onChange={(e) => {
                const v = Number(e.target.value);
                setCutoffB(Math.max(v, cutoffA + 3));
              }}
              className="w-full accent-amber-600 cursor-pointer"
            />
          </div>

          <div className="sm:col-span-2 flex items-center text-xs text-slate-600 bg-slate-50 rounded-md px-3 py-2 border border-slate-200">
            <span>
              Excel Eşdeğeri Formül:{' '}
              <code className="font-mono text-slate-900">
                =EĞER(Kümülatif&lt;={cutoffA}%;&quot;A&quot;;EĞER(Kümülatif&lt;={cutoffB}%;&quot;B&quot;;&quot;C&quot;))
              </code>
            </span>
          </div>
        </div>
      </section>

      {/* ABC Summary Strip */}
      <section className="rounded-lg border border-slate-200 bg-white">
        <div className="grid grid-cols-1 divide-y divide-slate-200 md:grid-cols-3 md:divide-y-0 md:divide-x">
          {(
            [
              {
                cls: 'A',
                title: 'A Sınıfı · Stratejik Odak',
                desc: 'Yüksek etki yaratan ana çekirdek grup',
                items: summary.A,
                color: 'text-emerald-700',
              },
              {
                cls: 'B',
                title: 'B Sınıfı · Destekleyici Hacim',
                desc: 'İstikrarlı büyüme potansiyeli taşıyan orta grup',
                items: summary.B,
                color: 'text-amber-700',
              },
              {
                cls: 'C',
                title: 'C Sınıfı · Uzun Kuyruk',
                desc: 'Düşük katkılı, stok/maliyet optimizasyonu adayı',
                items: summary.C,
                color: 'text-slate-600',
              },
            ] as const
          ).map((grp) => {
            const grpSum = grp.items.reduce((acc, i) => acc + i.value, 0);
            const grpShare = summary.total > 0 ? grpSum / summary.total : 0;
            return (
              <div key={grp.cls} className="p-5">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className={`text-sm font-semibold ${grp.color}`}>{grp.title}</h2>
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    {grp.items.length} / {rows.length} öğe
                  </span>
                </div>
                <p className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                  {formatPercent(grpShare)}
                </p>
                <p className="mt-1 text-xs text-slate-500 tabular-nums">
                  Toplam: {isCurrency ? formatTRY(grpSum) : `${formatNumber(grpSum)} Adet`} · {grp.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Pareto SVG Chart + Ranked ABC Table */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="rounded-lg border border-slate-200 bg-white p-5 xl:col-span-6">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Pareto Eğrisi ve Kümülatif Katkı Grafiği
              </h2>
              <p className="text-xs text-slate-500">
                Çubuklar: Bireysel Değer · Çizgi: Kümülatif Pay % · Kesik Çizgi: %{cutoffA} Eşiği
              </p>
            </div>
            {hovered && (
              <span className="font-mono text-xs text-slate-800 tabular-nums">
                {hovered.label}: {isCurrency ? formatTRY(hovered.value) : formatNumber(hovered.value)} (Küm.{' '}
                {formatPercent(hovered.cumulativeShare)})
              </span>
            )}
          </div>

          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-64 overflow-visible select-none"
            role="img"
            aria-label="Pareto ABC Grafiği"
          >
            {/* Gridlines */}
            {[0, 0.25, 0.5, 0.75, 1].map((t) => {
              const y = padT + plotH * (1 - t);
              return (
                <g key={t}>
                  <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#e2e8f0" strokeDasharray="2 2" />
                  <text
                    x={padL - 8}
                    y={y + 3}
                    textAnchor="end"
                    className="fill-slate-400 text-[10px] font-mono tabular-nums"
                  >
                    {isCurrency
                      ? `${Math.round((maxVal * t) / 1000)}K`
                      : formatNumber(Math.round(maxVal * t))}
                  </text>
                  <text
                    x={width - padR + 8}
                    y={y + 3}
                    textAnchor="start"
                    className="fill-slate-500 text-[10px] font-mono tabular-nums"
                  >
                    %{Math.round(t * 100)}
                  </text>
                </g>
              );
            })}

            {/* Cutoff A horizontal threshold line */}
            <line
              x1={padL}
              y1={padT + plotH * (1 - cutoffA / 100)}
              x2={width - padR}
              y2={padT + plotH * (1 - cutoffA / 100)}
              stroke="#059669"
              strokeWidth={1.5}
              strokeDasharray="4 3"
            />

            {/* Bars */}
            {rows.map((r, i) => {
              const cx = padL + i * slotW + slotW / 2;
              const barH = (Math.max(0, r.value) / maxVal) * plotH;
              const fill =
                r.abcClass === 'A' ? '#059669' : r.abcClass === 'B' ? '#d97706' : '#64748b';
              return (
                <g
                  key={r.label}
                  onMouseEnter={() => setHoveredIdx(i)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="cursor-pointer"
                >
                  <rect
                    x={cx - barW / 2}
                    y={padT + plotH - barH}
                    width={barW}
                    height={Math.max(1, barH)}
                    rx={2}
                    fill={fill}
                    opacity={hoveredIdx === null || hoveredIdx === i ? 0.92 : 0.45}
                  />
                  <text
                    x={cx}
                    y={height - 22}
                    textAnchor="middle"
                    className="fill-slate-600 text-[9px] font-mono"
                  >
                    #{i + 1}
                  </text>
                </g>
              );
            })}

            {/* Cumulative Curve */}
            {rows.length > 1 && (
              <polyline
                fill="none"
                stroke="#0f172a"
                strokeWidth={2}
                strokeLinejoin="round"
                points={cumLinePoints}
              />
            )}
            {rows.map((r, i) => {
              const cx = padL + i * slotW + slotW / 2;
              const cy = padT + plotH * (1 - r.cumulativeShare);
              return (
                <circle
                  key={`c-${r.label}`}
                  cx={cx}
                  cy={cy}
                  r={hoveredIdx === i ? 4.5 : 2.8}
                  fill="#ffffff"
                  stroke="#0f172a"
                  strokeWidth={2}
                />
              );
            })}
          </svg>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5 xl:col-span-6">
          <div className="mb-3 flex items-baseline justify-between gap-2 border-b border-slate-100 pb-3">
            <h2 className="text-base font-semibold text-slate-900">ABC Sınıflandırma Tablosu</h2>
            <span className="font-mono text-xs text-slate-500 tabular-nums">{rows.length} kayıt</span>
          </div>

          <div className="overflow-x-auto max-h-80">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-white">
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-2 font-semibold">#</th>
                  <th className="py-2 px-2 font-semibold">Öğe</th>
                  <th className="py-2 px-2 text-right font-semibold">Değer</th>
                  <th className="py-2 px-2 text-right font-semibold">Pay %</th>
                  <th className="py-2 px-2 text-right font-semibold">Küm. %</th>
                  <th className="py-2 pl-2 text-right font-semibold">Sınıf</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {rows.map((r, idx) => (
                  <tr
                    key={r.label}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className={hoveredIdx === idx ? 'bg-slate-50' : 'hover:bg-slate-50'}
                  >
                    <td className="py-2 pr-2 font-mono text-slate-400">{idx + 1}</td>
                    <td className="py-2 px-2">
                      <div className="font-medium text-slate-900">{r.label}</div>
                      {r.subLabel && <div className="text-[11px] text-slate-500">{r.subLabel}</div>}
                    </td>
                    <td className="py-2 px-2 text-right font-mono text-slate-800 whitespace-nowrap">
                      {isCurrency ? formatTRY(r.value) : formatNumber(r.value)}
                    </td>
                    <td className="py-2 px-2 text-right font-mono text-slate-600">
                      {formatPercent(r.share)}
                    </td>
                    <td className="py-2 px-2 text-right font-mono text-slate-900 font-medium">
                      {formatPercent(r.cumulativeShare)}
                    </td>
                    <td
                      className={`py-2 pl-2 text-right font-mono font-bold whitespace-nowrap ${
                        r.abcClass === 'A'
                          ? 'text-emerald-700'
                          : r.abcClass === 'B'
                            ? 'text-amber-700'
                            : 'text-slate-500'
                      }`}
                    >
                      {r.abcClass} Sınıfı
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
