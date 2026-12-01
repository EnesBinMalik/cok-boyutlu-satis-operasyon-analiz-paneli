import React, { useState } from 'react';
import { formatNumber, formatPercent, formatTRY } from '../data/salesData';

export interface MonthlyChartDatum {
  key: string;
  label: string;
  short: string;
  brutCiro: number;
  netCiro: number;
  netKar: number;
  karMarji: number;
  momDelta: number | null;
}

export const MonthlyTrendChart: React.FC<{ data: MonthlyChartDatum[] }> = ({ data }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center text-sm text-slate-500">
        Seçili filtreler için aylık veri bulunamadı.
      </div>
    );
  }

  const width = 640;
  const height = 220;
  const padL = 58;
  const padR = 44;
  const padT = 20;
  const padB = 30;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const maxVal = Math.max(...data.map((d) => Math.max(d.netCiro, d.netKar, 10000)));
  const yMax = Math.ceil(maxVal / 50000) * 50000 || 100000;
  const maxMargin = Math.max(0.5, ...data.map((d) => d.karMarji));

  const slotW = plotW / data.length;
  const barW = Math.min(28, slotW * 0.56);

  const linePoints = data
    .map((d, i) => {
      const x = padL + i * slotW + slotW / 2;
      const y = padT + plotH - (Math.min(d.karMarji, maxMargin) / maxMargin) * plotH;
      return `${x},${y}`;
    })
    .join(' ');

  const hovered = hoveredIdx !== null ? data[hoveredIdx] : null;

  return (
    <div className="relative">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 bg-emerald-600 inline-block rounded-xs" />
            Net Ciro (₺)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 bg-slate-800 inline-block rounded-xs" />
            Net Kâr (₺)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-3.5 bg-amber-600 inline-block" />
            Kâr Marjı (%)
          </span>
        </div>
        {hovered && (
          <div className="font-mono text-xs text-slate-800 tabular-nums">
            {hovered.label}: {formatTRY(hovered.netCiro)} · Kâr {formatTRY(hovered.netKar)} (
            {formatPercent(hovered.karMarji)})
          </div>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-56 overflow-visible select-none"
        role="img"
        aria-label="Aylık Net Ciro, Net Kâr ve Kâr Marjı Trend Grafiği"
      >
        {/* Horizontal gridlines */}
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = padT + plotH * (1 - t);
          const val = yMax * t;
          return (
            <g key={t}>
              <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#e2e8f0" strokeDasharray="2 2" />
              <text
                x={padL - 8}
                y={y + 3}
                textAnchor="end"
                className="fill-slate-400 text-[10px] font-mono tabular-nums"
              >
                {val >= 1000000
                  ? `${(val / 1000000).toFixed(1)}M`
                  : `${Math.round(val / 1000)}K`}
              </text>
            </g>
          );
        })}

        {/* Right axis labels for margin % */}
        {[0, 0.5, 1].map((t) => {
          const y = padT + plotH * (1 - t);
          return (
            <text
              key={t}
              x={width - padR + 8}
              y={y + 3}
              textAnchor="start"
              className="fill-amber-700 text-[10px] font-mono tabular-nums"
            >
              %{Math.round(maxMargin * t * 100)}
            </text>
          );
        })}

        {/* Bars */}
        {data.map((d, i) => {
          const cx = padL + i * slotW + slotW / 2;
          const netH = (d.netCiro / yMax) * plotH;
          const profitH = (Math.max(0, d.netKar) / yMax) * plotH;
          const isHovered = hoveredIdx === i;

          return (
            <g
              key={d.key}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              <rect
                x={padL + i * slotW}
                y={padT}
                width={slotW}
                height={plotH}
                fill={isHovered ? '#f1f5f9' : 'transparent'}
              />
              <rect
                x={cx - barW / 2}
                y={padT + plotH - netH}
                width={barW * 0.62}
                height={Math.max(1, netH)}
                rx={2}
                fill={isHovered ? '#047857' : '#059669'}
              />
              <rect
                x={cx - barW / 2 + barW * 0.66}
                y={padT + plotH - profitH}
                width={barW * 0.34}
                height={Math.max(1, profitH)}
                rx={2}
                fill="#1e293b"
              />
              <text
                x={cx}
                y={height - 10}
                textAnchor="middle"
                className={`text-[10px] font-medium ${isHovered ? 'fill-slate-900' : 'fill-slate-500'}`}
              >
                {d.short}
              </text>
            </g>
          );
        })}

        {/* Margin Trend Line */}
        {data.length > 1 && (
          <polyline
            fill="none"
            stroke="#d97706"
            strokeWidth={2}
            strokeLinejoin="round"
            points={linePoints}
          />
        )}
        {data.map((d, i) => {
          const cx = padL + i * slotW + slotW / 2;
          const cy = padT + plotH - (Math.min(d.karMarji, maxMargin) / maxMargin) * plotH;
          return (
            <circle
              key={`dot-${d.key}`}
              cx={cx}
              cy={cy}
              r={hoveredIdx === i ? 4.5 : 3}
              fill="#ffffff"
              stroke="#d97706"
              strokeWidth={2}
            />
          );
        })}
      </svg>
    </div>
  );
};

export interface CategoryBarDatum {
  label: string;
  netCiro: number;
  netKar: number;
  share: number;
  karMarji: number;
}

export const CategoryShareChart: React.FC<{ data: CategoryBarDatum[] }> = ({ data }) => {
  if (data.length === 0) {
    return (
      <div className="flex h-44 items-center justify-center text-sm text-slate-500">
        Kategori verisi bulunamadı.
      </div>
    );
  }

  const maxCiro = Math.max(...data.map((d) => d.netCiro), 1);

  return (
    <div className="space-y-2.5">
      {data.map((item) => {
        const ciroPct = (item.netCiro / maxCiro) * 100;
        const karPct = (Math.max(0, item.netKar) / maxCiro) * 100;
        return (
          <div key={item.label} className="space-y-1">
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span className="font-medium text-slate-800 truncate">{item.label}</span>
              <span className="font-mono text-slate-600 tabular-nums whitespace-nowrap shrink-0">
                {formatTRY(item.netCiro)} ({formatPercent(item.share)}) · Marj {formatPercent(item.karMarji)}
              </span>
            </div>
            <div className="relative h-3 w-full bg-slate-100 rounded-xs overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 bg-emerald-600 transition-all duration-200"
                style={{ width: `${Math.max(2, ciroPct)}%` }}
              />
              <div
                className="absolute inset-y-0 left-0 bg-slate-900/75 transition-all duration-200"
                style={{ width: `${Math.max(1, karPct)}%` }}
              />
            </div>
          </div>
        );
      })}
      <div className="pt-1 flex items-center gap-4 text-[11px] text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 bg-emerald-600 inline-block rounded-xs" />
          Net Ciro
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 bg-slate-900/75 inline-block rounded-xs" />
          İçindeki Net Kâr Payı
        </span>
      </div>
    </div>
  );
};

export interface RegionChannelDatum {
  region: string;
  channels: { channel: string; value: number; share: number }[];
  total: number;
}

const CHANNEL_COLORS: Record<string, string> = {
  'B2B Kurumsal': '#059669',
  'E-Ticaret': '#0f766e',
  'Bayi Ağı': '#334155',
  Pazaryeri: '#d97706',
};

export const RegionChannelChart: React.FC<{ data: RegionChannelDatum[]; channelKeys: string[] }> = ({
  data,
  channelKeys,
}) => {
  if (data.length === 0) {
    return (
      <div className="flex h-44 items-center justify-center text-sm text-slate-500">
        Bölge verisi bulunamadı.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
        {channelKeys.map((ch) => (
          <span key={ch} className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 inline-block rounded-xs"
              style={{ backgroundColor: CHANNEL_COLORS[ch] || '#64748b' }}
            />
            {ch}
          </span>
        ))}
      </div>

      <div className="space-y-2.5">
        {data.map((row) => (
          <div key={row.region} className="space-y-1">
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span className="font-medium text-slate-800 truncate">{row.region}</span>
              <span className="font-mono text-slate-600 tabular-nums whitespace-nowrap shrink-0">
                {formatTRY(row.total)}
              </span>
            </div>
            <div className="flex h-3.5 w-full bg-slate-100 rounded-xs overflow-hidden">
              {row.channels.map((c) => {
                if (c.share <= 0) return null;
                return (
                  <div
                    key={c.channel}
                    title={`${row.region} · ${c.channel}: ${formatTRY(c.value)} (${formatPercent(c.share)})`}
                    className="h-full transition-all duration-200 border-r border-white/40 last:border-r-0"
                    style={{
                      width: `${c.share * 100}%`,
                      backgroundColor: CHANNEL_COLORS[c.channel] || '#64748b',
                    }}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export interface RiskBarDatum {
  label: string;
  completedCount: number;
  cancelledCount: number;
  returnedCount: number;
  totalCount: number;
  riskRate: number;
  lostRevenue: number;
}

export const RiskStackedChart: React.FC<{ data: RiskBarDatum[] }> = ({ data }) => {
  if (data.length === 0) {
    return (
      <div className="flex h-44 items-center justify-center text-sm text-slate-500">
        Operasyonel durum verisi bulunamadı.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 bg-emerald-600 inline-block rounded-xs" />
          Tamamlandı
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 bg-amber-500 inline-block rounded-xs" />
          İade
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 bg-red-600 inline-block rounded-xs" />
          İptal
        </span>
      </div>

      <div className="space-y-2.5">
        {data.map((row) => {
          const total = Math.max(row.totalCount, 1);
          const compPct = (row.completedCount / total) * 100;
          const retPct = (row.returnedCount / total) * 100;
          const canPct = (row.cancelledCount / total) * 100;

          return (
            <div key={row.label} className="space-y-1">
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <span className="font-medium text-slate-800 truncate">{row.label}</span>
                <span className="font-mono text-slate-600 tabular-nums whitespace-nowrap shrink-0">
                  Risk {formatPercent(row.riskRate)} · Kayıp {formatTRY(row.lostRevenue)} ({formatNumber(row.cancelledCount + row.returnedCount)}/{formatNumber(row.totalCount)})
                </span>
              </div>
              <div className="flex h-3 w-full bg-slate-100 rounded-xs overflow-hidden">
                <div className="h-full bg-emerald-600" style={{ width: `${compPct}%` }} />
                <div className="h-full bg-amber-500" style={{ width: `${retPct}%` }} />
                <div className="h-full bg-red-600" style={{ width: `${canPct}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
