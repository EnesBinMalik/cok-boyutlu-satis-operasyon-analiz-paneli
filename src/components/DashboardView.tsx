import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, FilterX, RotateCcw } from 'lucide-react';
import {
  CATEGORIES,
  CHANNELS,
  MONTHS_TR,
  REGIONS,
  REPS,
  SalesRecord,
  STATUSES,
  TransactionStatus,
  formatNumber,
  formatPercent,
  formatTRY,
} from '../data/salesData';
import {
  CategoryShareChart,
  MonthlyTrendChart,
  RegionChannelChart,
  RiskStackedChart,
} from './PivotCharts';

type DisplayMode = 'currency' | 'share' | 'trend';
type PivotFocus = 'all' | 'p1' | 'p2' | 'p3' | 'p4';
type RiskDimension = 'Kanal' | 'Kategori' | 'Sehir_Bolge' | 'Temsilci';

interface SlicerGroupProps<T extends string> {
  title: string;
  options: readonly T[];
  selected: T[];
  counts: Record<string, number>;
  onToggle: (item: T) => void;
  onClear: () => void;
}

function SlicerGroup<T extends string>({
  title,
  options,
  selected,
  counts,
  onToggle,
  onClear,
}: SlicerGroupProps<T>) {
  return (
    <div className="border-b border-slate-200 pb-4 last:border-b-0 last:pb-0">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold tracking-tight text-slate-800">{title}</span>
        {selected.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 hover:text-emerald-900 whitespace-nowrap shrink-0 cursor-pointer"
            title={`${title} filtresini temizle`}
          >
            <FilterX className="h-3 w-3" />
            Temizle
          </button>
        )}
      </div>
      <div className="space-y-1">
        {options.map((opt) => {
          const isSelected = selected.includes(opt);
          const count = counts[opt] || 0;
          const isEmpty = count === 0;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onToggle(opt)}
              className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-emerald-700 text-white font-medium'
                  : isEmpty
                    ? 'bg-slate-50 text-slate-400 hover:bg-slate-100'
                    : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span className="truncate">{opt}</span>
              <span
                className={`font-mono text-[11px] tabular-nums whitespace-nowrap shrink-0 ${
                  isSelected ? 'text-emerald-100' : 'text-slate-400'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export const DashboardView: React.FC<{ records: SalesRecord[] }> = ({ records }) => {
  const [startMonthIdx, setStartMonthIdx] = useState<number>(0);
  const [endMonthIdx, setEndMonthIdx] = useState<number>(11);
  const [selectedRegions, setSelectedRegions] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedChannels, setSelectedChannels] = useState<string[]>([]);
  const [selectedReps, setSelectedReps] = useState<string[]>([]);
  const [selectedStatuses, setSelectedStatuses] = useState<TransactionStatus[]>([]);

  const [displayMode, setDisplayMode] = useState<DisplayMode>('currency');
  const [pivotFocus, setPivotFocus] = useState<PivotFocus>('all');
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({
    Elektronik: true,
    'Yazılım & Lisans': true,
  });
  const [riskDimension, setRiskDimension] = useState<RiskDimension>('Kanal');

  const activeMonthKeys = useMemo(() => {
    const low = Math.min(startMonthIdx, endMonthIdx);
    const high = Math.max(startMonthIdx, endMonthIdx);
    return new Set(MONTHS_TR.slice(low, high + 1).map((m) => m.key));
  }, [startMonthIdx, endMonthIdx]);

  const toggleItem = <T extends string>(
    list: T[],
    setter: React.Dispatch<React.SetStateAction<T[]>>,
    item: T
  ) => {
    setter(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  };

  const hasActiveFilters =
    startMonthIdx !== 0 ||
    endMonthIdx !== 11 ||
    selectedRegions.length > 0 ||
    selectedCategories.length > 0 ||
    selectedChannels.length > 0 ||
    selectedReps.length > 0 ||
    selectedStatuses.length > 0;

  const resetAllFilters = () => {
    setStartMonthIdx(0);
    setEndMonthIdx(11);
    setSelectedRegions([]);
    setSelectedCategories([]);
    setSelectedChannels([]);
    setSelectedReps([]);
    setSelectedStatuses([]);
  };

  // Filtered dataset matching all active slicers + timeline
  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      if (!activeMonthKeys.has(r.AyKey)) return false;
      if (selectedRegions.length > 0 && !selectedRegions.includes(r.Sehir_Bolge)) return false;
      if (selectedCategories.length > 0 && !selectedCategories.includes(r.Kategori)) return false;
      if (selectedChannels.length > 0 && !selectedChannels.includes(r.Kanal)) return false;
      if (selectedReps.length > 0 && !selectedReps.includes(r.Temsilci)) return false;
      if (selectedStatuses.length > 0 && !selectedStatuses.includes(r.Durum)) return false;
      return true;
    });
  }, [
    records,
    activeMonthKeys,
    selectedRegions,
    selectedCategories,
    selectedChannels,
    selectedReps,
    selectedStatuses,
  ]);

  // Records ignoring Durum slicer (for Pivot 4 Risk Analysis when user wants full status breakdown)
  const riskBaseRecords = useMemo(() => {
    return records.filter((r) => {
      if (!activeMonthKeys.has(r.AyKey)) return false;
      if (selectedRegions.length > 0 && !selectedRegions.includes(r.Sehir_Bolge)) return false;
      if (selectedCategories.length > 0 && !selectedCategories.includes(r.Kategori)) return false;
      if (selectedChannels.length > 0 && !selectedChannels.includes(r.Kanal)) return false;
      if (selectedReps.length > 0 && !selectedReps.includes(r.Temsilci)) return false;
      return true;
    });
  }, [records, activeMonthKeys, selectedRegions, selectedCategories, selectedChannels, selectedReps]);

  // Cross-filtered counts for each slicer (Excel-style available item counts)
  const slicerCounts = useMemo(() => {
    const counts = {
      region: {} as Record<string, number>,
      category: {} as Record<string, number>,
      channel: {} as Record<string, number>,
      rep: {} as Record<string, number>,
      status: {} as Record<string, number>,
    };

    for (const r of records) {
      if (!activeMonthKeys.has(r.AyKey)) continue;
      const matchReg = selectedRegions.length === 0 || selectedRegions.includes(r.Sehir_Bolge);
      const matchCat = selectedCategories.length === 0 || selectedCategories.includes(r.Kategori);
      const matchCh = selectedChannels.length === 0 || selectedChannels.includes(r.Kanal);
      const matchRep = selectedReps.length === 0 || selectedReps.includes(r.Temsilci);
      const matchSt = selectedStatuses.length === 0 || selectedStatuses.includes(r.Durum);

      if (matchCat && matchCh && matchRep && matchSt) {
        counts.region[r.Sehir_Bolge] = (counts.region[r.Sehir_Bolge] || 0) + 1;
      }
      if (matchReg && matchCh && matchRep && matchSt) {
        counts.category[r.Kategori] = (counts.category[r.Kategori] || 0) + 1;
      }
      if (matchReg && matchCat && matchRep && matchSt) {
        counts.channel[r.Kanal] = (counts.channel[r.Kanal] || 0) + 1;
      }
      if (matchReg && matchCat && matchCh && matchSt) {
        counts.rep[r.Temsilci] = (counts.rep[r.Temsilci] || 0) + 1;
      }
      if (matchReg && matchCat && matchCh && matchRep) {
        counts.status[r.Durum] = (counts.status[r.Durum] || 0) + 1;
      }
    }
    return counts;
  }, [
    records,
    activeMonthKeys,
    selectedRegions,
    selectedCategories,
    selectedChannels,
    selectedReps,
    selectedStatuses,
  ]);

  // KPI Metrics
  const kpi = useMemo(() => {
    let brutCiro = 0;
    let indirim = 0;
    let netCiro = 0;
    let netKar = 0;
    let totalAdet = 0;
    let completedAdet = 0;
    let riskCount = 0;
    let lostRevenue = 0;

    for (const r of filteredRecords) {
      brutCiro += r.Brut_Tutar;
      indirim += r.Indirim_Tutari;
      netCiro += r.Gerceklesen_Net_Ciro;
      netKar += r.Net_Kar;
      totalAdet += r.Adet;
      if (r.Durum === 'Tamamlandı') {
        completedAdet += r.Adet;
      } else {
        riskCount += 1;
        lostRevenue += r.Net_Ciro;
      }
    }

    const karMarji = netCiro > 0 ? netKar / netCiro : 0;
    const etkinIndirim = brutCiro > 0 ? indirim / brutCiro : 0;
    const riskRate = filteredRecords.length > 0 ? riskCount / filteredRecords.length : 0;

    return {
      brutCiro,
      netCiro,
      netKar,
      karMarji,
      etkinIndirim,
      totalAdet,
      completedAdet,
      riskCount,
      riskRate,
      lostRevenue,
      recordCount: filteredRecords.length,
    };
  }, [filteredRecords]);

  // Pivot 1: Monthly Trend
  const pivot1Monthly = useMemo(() => {
    const low = Math.min(startMonthIdx, endMonthIdx);
    const high = Math.max(startMonthIdx, endMonthIdx);
    const activeMonths = MONTHS_TR.slice(low, high + 1);

    const map = new Map<
      string,
      { brutCiro: number; indirim: number; netCiro: number; netKar: number; adet: number; count: number }
    >();
    for (const m of activeMonths) {
      map.set(m.key, { brutCiro: 0, indirim: 0, netCiro: 0, netKar: 0, adet: 0, count: 0 });
    }

    for (const r of filteredRecords) {
      const bucket = map.get(r.AyKey);
      if (bucket) {
        bucket.brutCiro += r.Brut_Tutar;
        bucket.indirim += r.Indirim_Tutari;
        bucket.netCiro += r.Gerceklesen_Net_Ciro;
        bucket.netKar += r.Net_Kar;
        bucket.adet += r.Adet;
        bucket.count += 1;
      }
    }

    let prevNet: number | null = null;
    return activeMonths.map((m) => {
      const b = map.get(m.key)!;
      const karMarji = b.netCiro > 0 ? b.netKar / b.netCiro : 0;
      const share = kpi.netCiro > 0 ? b.netCiro / kpi.netCiro : 0;
      const momDelta = prevNet !== null && prevNet > 0 ? (b.netCiro - prevNet) / prevNet : null;
      prevNet = b.netCiro;
      return {
        key: m.key,
        label: m.label,
        short: m.short,
        quarter: m.quarter,
        ...b,
        karMarji,
        share,
        momDelta,
      };
    });
  }, [filteredRecords, startMonthIdx, endMonthIdx, kpi.netCiro]);

  // Pivot 2: Category -> Product Matrix
  const pivot2Categories = useMemo(() => {
    const catMap = new Map<
      string,
      {
        adet: number;
        brutCiro: number;
        indirim: number;
        netCiro: number;
        netKar: number;
        products: Map<
          string,
          { adet: number; brutCiro: number; indirim: number; netCiro: number; netKar: number }
        >;
      }
    >();

    for (const r of filteredRecords) {
      if (!catMap.has(r.Kategori)) {
        catMap.set(r.Kategori, {
          adet: 0,
          brutCiro: 0,
          indirim: 0,
          netCiro: 0,
          netKar: 0,
          products: new Map(),
        });
      }
      const cat = catMap.get(r.Kategori)!;
      cat.adet += r.Adet;
      cat.brutCiro += r.Brut_Tutar;
      cat.indirim += r.Indirim_Tutari;
      cat.netCiro += r.Gerceklesen_Net_Ciro;
      cat.netKar += r.Net_Kar;

      if (!cat.products.has(r.Urun)) {
        cat.products.set(r.Urun, { adet: 0, brutCiro: 0, indirim: 0, netCiro: 0, netKar: 0 });
      }
      const prod = cat.products.get(r.Urun)!;
      prod.adet += r.Adet;
      prod.brutCiro += r.Brut_Tutar;
      prod.indirim += r.Indirim_Tutari;
      prod.netCiro += r.Gerceklesen_Net_Ciro;
      prod.netKar += r.Net_Kar;
    }

    return Array.from(catMap.entries())
      .map(([kategori, val]) => {
        const share = kpi.netCiro > 0 ? val.netCiro / kpi.netCiro : 0;
        const karMarji = val.netCiro > 0 ? val.netKar / val.netCiro : 0;
        const avgIndirim = val.brutCiro > 0 ? val.indirim / val.brutCiro : 0;
        const products = Array.from(val.products.entries())
          .map(([urun, pv]) => ({
            urun,
            ...pv,
            share: kpi.netCiro > 0 ? pv.netCiro / kpi.netCiro : 0,
            karMarji: pv.netCiro > 0 ? pv.netKar / pv.netCiro : 0,
            avgIndirim: pv.brutCiro > 0 ? pv.indirim / pv.brutCiro : 0,
          }))
          .sort((a, b) => b.netCiro - a.netCiro);

        return {
          kategori,
          ...val,
          share,
          karMarji,
          avgIndirim,
          products,
        };
      })
      .sort((a, b) => b.netCiro - a.netCiro);
  }, [filteredRecords, kpi.netCiro]);

  // Pivot 3: Region x Channel Cross-tab
  const pivot3RegionChannel = useMemo(() => {
    const channelTotals: Record<string, number> = {};
    for (const ch of CHANNELS) channelTotals[ch] = 0;

    const rows = REGIONS.map((region) => {
      const chMap: Record<string, number> = {};
      for (const ch of CHANNELS) chMap[ch] = 0;
      let total = 0;
      let profit = 0;

      for (const r of filteredRecords) {
        if (r.Sehir_Bolge === region) {
          chMap[r.Kanal] = (chMap[r.Kanal] || 0) + r.Gerceklesen_Net_Ciro;
          total += r.Gerceklesen_Net_Ciro;
          profit += r.Net_Kar;
          channelTotals[r.Kanal] = (channelTotals[r.Kanal] || 0) + r.Gerceklesen_Net_Ciro;
        }
      }

      return {
        region,
        total,
        profit,
        karMarji: total > 0 ? profit / total : 0,
        grandShare: kpi.netCiro > 0 ? total / kpi.netCiro : 0,
        channels: CHANNELS.map((ch) => ({
          channel: ch,
          value: chMap[ch],
          share: total > 0 ? chMap[ch] / total : 0,
        })),
      };
    })
      .filter((r) => r.total > 0 || selectedRegions.length === 0)
      .sort((a, b) => b.total - a.total);

    return { rows, channelTotals };
  }, [filteredRecords, kpi.netCiro, selectedRegions.length]);

  // Pivot 4: Operational Risk (Cancellation & Return Rate)
  const pivot4Risk = useMemo(() => {
    const map = new Map<
      string,
      {
        completedCount: number;
        cancelledCount: number;
        returnedCount: number;
        totalCount: number;
        lostRevenue: number;
        realizedRevenue: number;
      }
    >();

    for (const r of riskBaseRecords) {
      const key = r[riskDimension];
      if (!map.has(key)) {
        map.set(key, {
          completedCount: 0,
          cancelledCount: 0,
          returnedCount: 0,
          totalCount: 0,
          lostRevenue: 0,
          realizedRevenue: 0,
        });
      }
      const bucket = map.get(key)!;
      bucket.totalCount += 1;
      if (r.Durum === 'Tamamlandı') {
        bucket.completedCount += 1;
        bucket.realizedRevenue += r.Gerceklesen_Net_Ciro;
      } else if (r.Durum === 'İptal') {
        bucket.cancelledCount += 1;
        bucket.lostRevenue += r.Net_Ciro;
      } else {
        bucket.returnedCount += 1;
        bucket.lostRevenue += r.Net_Ciro;
      }
    }

    return Array.from(map.entries())
      .map(([label, v]) => ({
        label,
        ...v,
        cancelRate: v.totalCount > 0 ? v.cancelledCount / v.totalCount : 0,
        returnRate: v.totalCount > 0 ? v.returnedCount / v.totalCount : 0,
        riskRate: v.totalCount > 0 ? (v.cancelledCount + v.returnedCount) / v.totalCount : 0,
      }))
      .sort((a, b) => b.riskRate - a.riskRate);
  }, [riskBaseRecords, riskDimension]);

  const applyQuarterPreset = (q: 'ALL' | 'Q1' | 'Q2' | 'Q3' | 'Q4') => {
    if (q === 'ALL') {
      setStartMonthIdx(0);
      setEndMonthIdx(11);
    } else if (q === 'Q1') {
      setStartMonthIdx(0);
      setEndMonthIdx(2);
    } else if (q === 'Q2') {
      setStartMonthIdx(3);
      setEndMonthIdx(5);
    } else if (q === 'Q3') {
      setStartMonthIdx(6);
      setEndMonthIdx(8);
    } else {
      setStartMonthIdx(9);
      setEndMonthIdx(11);
    }
  };

  const handleTimelineClick = (idx: number) => {
    // If single month already selected or clicking outside range, select range cleanly
    if (startMonthIdx === idx && endMonthIdx === idx) {
      setStartMonthIdx(0);
      setEndMonthIdx(11);
    } else if (startMonthIdx === 0 && endMonthIdx === 11) {
      setStartMonthIdx(idx);
      setEndMonthIdx(idx);
    } else if (idx < startMonthIdx) {
      setStartMonthIdx(idx);
    } else if (idx > endMonthIdx) {
      setEndMonthIdx(idx);
    } else {
      setStartMonthIdx(idx);
      setEndMonthIdx(idx);
    }
  };

  const activeRangeLabel = useMemo(() => {
    const low = Math.min(startMonthIdx, endMonthIdx);
    const high = Math.max(startMonthIdx, endMonthIdx);
    if (low === 0 && high === 11) return 'Tüm Yıl (Oca – Ara 2026)';
    if (low === high) return MONTHS_TR[low].label;
    return `${MONTHS_TR[low].short} – ${MONTHS_TR[high].short} 2026`;
  }, [startMonthIdx, endMonthIdx]);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        {/* Left Excel Slicer Rail */}
        <aside className="w-full shrink-0 rounded-lg border border-slate-200 bg-white p-4 lg:w-64 lg:sticky lg:top-6">
          <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Dilimleyiciler (Slicers)</h2>
              <p className="text-[11px] text-slate-500 tabular-nums">
                {formatNumber(kpi.recordCount)} / {formatNumber(records.length)} işlem aktif
              </p>
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                Sıfırla
              </button>
            )}
          </div>

          <div className="space-y-4">
            <SlicerGroup
              title="Şehir / Bölge"
              options={REGIONS}
              selected={selectedRegions}
              counts={slicerCounts.region}
              onToggle={(item) => toggleItem(selectedRegions, setSelectedRegions, item)}
              onClear={() => setSelectedRegions([])}
            />
            <SlicerGroup
              title="Kategori"
              options={CATEGORIES}
              selected={selectedCategories}
              counts={slicerCounts.category}
              onToggle={(item) => toggleItem(selectedCategories, setSelectedCategories, item)}
              onClear={() => setSelectedCategories([])}
            />
            <SlicerGroup
              title="Satış Kanalı"
              options={CHANNELS}
              selected={selectedChannels}
              counts={slicerCounts.channel}
              onToggle={(item) => toggleItem(selectedChannels, setSelectedChannels, item)}
              onClear={() => setSelectedChannels([])}
            />
            <SlicerGroup
              title="Satış Temsilcisi"
              options={REPS}
              selected={selectedReps}
              counts={slicerCounts.rep}
              onToggle={(item) => toggleItem(selectedReps, setSelectedReps, item)}
              onClear={() => setSelectedReps([])}
            />
            <SlicerGroup
              title="İşlem Durumu"
              options={STATUSES}
              selected={selectedStatuses}
              counts={slicerCounts.status}
              onToggle={(item) => toggleItem(selectedStatuses, setSelectedStatuses, item)}
              onClear={() => setSelectedStatuses([])}
            />
          </div>
        </aside>

        {/* Main Analytical Viewport */}
        <div className="min-w-0 flex-1 space-y-6">
          {/* Timeline + Context Header */}
          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span>Karar Destek Ekranı</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-slate-700">{activeRangeLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>tblSatislar ({records.length} İşlem)</span>
                </div>
                <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Çok Boyutlu Satış, Bölge ve Ürün Performansı Paneli
                </h1>
              </div>

              {/* Quarter Presets */}
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 self-start sm:self-auto">
                {(['ALL', 'Q1', 'Q2', 'Q3', 'Q4'] as const).map((q) => {
                  const isActive =
                    (q === 'ALL' && startMonthIdx === 0 && endMonthIdx === 11) ||
                    (q === 'Q1' && startMonthIdx === 0 && endMonthIdx === 2) ||
                    (q === 'Q2' && startMonthIdx === 3 && endMonthIdx === 5) ||
                    (q === 'Q3' && startMonthIdx === 6 && endMonthIdx === 8) ||
                    (q === 'Q4' && startMonthIdx === 9 && endMonthIdx === 11);
                  return (
                    <button
                      key={q}
                      type="button"
                      onClick={() => applyQuarterPreset(q)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {q === 'ALL' ? 'Tümü' : q}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive 12-Month Timeline */}
            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between text-[11px] text-slate-500">
                <span>Zaman Çizelgesi (Başlangıç ve bitiş ayı seçmek için aylara tıklayın)</span>
                <span className="font-mono tabular-nums">{activeRangeLabel}</span>
              </div>
              <div className="grid grid-cols-6 gap-1 sm:grid-cols-12">
                {MONTHS_TR.map((m, idx) => {
                  const low = Math.min(startMonthIdx, endMonthIdx);
                  const high = Math.max(startMonthIdx, endMonthIdx);
                  const inRange = idx >= low && idx <= high;
                  const isEndpoint = idx === low || idx === high;
                  return (
                    <button
                      key={m.key}
                      type="button"
                      onClick={() => handleTimelineClick(idx)}
                      className={`rounded-md py-1.5 text-center text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        isEndpoint
                          ? 'bg-emerald-700 text-white'
                          : inRange
                            ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                            : 'bg-slate-50 text-slate-500 hover:bg-slate-100 border border-slate-200'
                      }`}
                    >
                      {m.short}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 4-Column KPI Strip (Clean hairline dividers, no nested cards) */}
          <section className="rounded-lg border border-slate-200 bg-white">
            <div className="grid grid-cols-1 divide-y divide-slate-200 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
              <div className="p-5">
                <p className="text-xs font-medium text-slate-500">Gerçekleşen Net Ciro</p>
                <p className="mt-1.5 font-mono text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
                  {formatTRY(kpi.netCiro)}
                </p>
                <p className="mt-1 text-xs text-slate-500 tabular-nums">
                  Brüt Tutar: {formatTRY(kpi.brutCiro)}
                </p>
              </div>

              <div className="p-5">
                <p className="text-xs font-medium text-slate-500">Net Kâr & Marj</p>
                <p className="mt-1.5 font-mono text-2xl font-semibold tracking-tight text-emerald-700 tabular-nums">
                  {formatTRY(kpi.netKar)}
                </p>
                <p className="mt-1 text-xs text-slate-500 tabular-nums">
                  Kâr Marjı: {formatPercent(kpi.karMarji)}
                </p>
              </div>

              <div className="p-5">
                <p className="text-xs font-medium text-slate-500">Toplam Hacim & İskonto</p>
                <p className="mt-1.5 font-mono text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
                  {formatNumber(kpi.completedAdet)} <span className="text-sm font-normal text-slate-500">Adet</span>
                </p>
                <p className="mt-1 text-xs text-slate-500 tabular-nums">
                  Etkin İndirim: {formatPercent(kpi.etkinIndirim)}
                </p>
              </div>

              <div className="p-5">
                <p className="text-xs font-medium text-slate-500">İptal & İade Riski</p>
                <p
                  className={`mt-1.5 font-mono text-2xl font-semibold tracking-tight tabular-nums ${
                    kpi.riskRate > 0.16 ? 'text-red-600' : 'text-amber-700'
                  }`}
                >
                  {formatPercent(kpi.riskRate)}
                </p>
                <p className="mt-1 text-xs text-slate-500 tabular-nums">
                  Kayıp Ciro: {formatTRY(kpi.lostRevenue)} ({kpi.riskCount} işlem)
                </p>
              </div>
            </div>
          </section>

          {/* Pivot Workspace Controls */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1">
              {(
                [
                  { id: 'all', label: 'Tüm Pivotlar (4)' },
                  { id: 'p1', label: '1. Aylık Trend' },
                  { id: 'p2', label: '2. Kategori & Ürün' },
                  { id: 'p3', label: '3. Bölge × Kanal' },
                  { id: 'p4', label: '4. İptal & İade' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPivotFocus(tab.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    pivotFocus === tab.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 p-1 self-start sm:self-auto">
              {(
                [
                  { id: 'currency', label: 'Tutar (₺)' },
                  { id: 'share', label: '% Genel Pay' },
                  { id: 'trend', label: 'Trend / Marj %' },
                ] as const
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setDisplayMode(mode.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    displayMode === mode.id
                      ? 'bg-emerald-700 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>

          {/* Empty State if filters yield 0 records */}
          {filteredRecords.length === 0 ? (
            <div className="rounded-lg border border-slate-200 bg-white p-10 text-center">
              <h3 className="text-base font-semibold text-slate-900">
                Seçili Dilimleyici Kriterleriyle Eşleşen İşlem Bulunamadı
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Farklı bir bölge, kategori veya zaman aralığı seçerek Pivot Tabloları yeniden hesaplatabilirsiniz.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-emerald-700 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-800 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Tüm Filtreleri Temizle
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
              {/* PIVOT 1: Monthly Trend */}
              {(pivotFocus === 'all' || pivotFocus === 'p1') && (
                <section
                  className={`rounded-lg border border-slate-200 bg-white p-5 ${
                    pivotFocus === 'p1' ? 'xl:col-span-2' : ''
                  }`}
                >
                  <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <h2 className="text-base font-semibold text-slate-900">
                        Pivot 1 · Aylık Ciro, Kârlılık ve Büyüme Trendi
                      </h2>
                      <p className="text-xs text-slate-500">
                        Satır: Tarih (Ay) · Değerler: Brüt Ciro, Net Ciro, Net Kâr, Önceki Aya Göre %
                      </p>
                    </div>
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      {pivot1Monthly.length} dönem
                    </span>
                  </div>

                  <MonthlyTrendChart data={pivot1Monthly} />

                  <div className="mt-4 overflow-x-auto border-t border-slate-200 pt-3">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="py-2 pr-3 font-semibold">Dönem</th>
                          <th className="py-2 px-2 text-right font-semibold">Brüt Ciro</th>
                          <th className="py-2 px-2 text-right font-semibold">Net Ciro</th>
                          <th className="py-2 px-2 text-right font-semibold">Net Kâr</th>
                          <th className="py-2 pl-2 text-right font-semibold">
                            {displayMode === 'share' ? 'Genel Pay %' : 'Aylık Δ / Marj'}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 tabular-nums">
                        {pivot1Monthly.map((row) => (
                          <tr key={row.key} className="hover:bg-slate-50">
                            <td className="py-2 pr-3 font-medium text-slate-800 whitespace-nowrap">
                              {row.label}
                            </td>
                            <td className="py-2 px-2 text-right font-mono text-slate-600">
                              {formatTRY(row.brutCiro)}
                            </td>
                            <td className="py-2 px-2 text-right font-mono font-medium text-slate-900">
                              {displayMode === 'share'
                                ? formatPercent(row.share)
                                : formatTRY(row.netCiro)}
                            </td>
                            <td className="py-2 px-2 text-right font-mono text-emerald-700">
                              {formatTRY(row.netKar)}
                            </td>
                            <td className="py-2 pl-2 text-right font-mono">
                              {displayMode === 'share' ? (
                                <span className="text-slate-700">{formatPercent(row.share)}</span>
                              ) : displayMode === 'trend' ? (
                                <span
                                  className={
                                    row.momDelta === null
                                      ? 'text-slate-400'
                                      : row.momDelta >= 0
                                        ? 'text-emerald-700'
                                        : 'text-red-600'
                                  }
                                >
                                  {row.momDelta === null
                                    ? '—'
                                    : `${row.momDelta >= 0 ? '+' : ''}${formatPercent(row.momDelta)}`}
                                </span>
                              ) : (
                                <span className="text-slate-700">{formatPercent(row.karMarji)}</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="border-t-2 border-slate-300 bg-slate-50 font-semibold tabular-nums">
                          <td className="py-2 pr-3 text-slate-900">Genel Toplam</td>
                          <td className="py-2 px-2 text-right font-mono text-slate-800">
                            {formatTRY(kpi.brutCiro)}
                          </td>
                          <td className="py-2 px-2 text-right font-mono text-slate-900">
                            {displayMode === 'share' ? '%100,0' : formatTRY(kpi.netCiro)}
                          </td>
                          <td className="py-2 px-2 text-right font-mono text-emerald-700">
                            {formatTRY(kpi.netKar)}
                          </td>
                          <td className="py-2 pl-2 text-right font-mono text-slate-800">
                            {formatPercent(kpi.karMarji)}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </section>
              )}

              {/* PIVOT 2: Category & Product Drill-Down */}
              {(pivotFocus === 'all' || pivotFocus === 'p2') && (
                <section
                  className={`rounded-lg border border-slate-200 bg-white p-5 ${
                    pivotFocus === 'p2' ? 'xl:col-span-2' : ''
                  }`}
                >
                  <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <h2 className="text-base font-semibold text-slate-900">
                        Pivot 2 · Kategori ve Ürün Kârlılık Matrisi
                      </h2>
                      <p className="text-xs text-slate-500">
                        Satır: Kategori → Ürün (tıklayarak genişletin) · Değerler: Adet, Net Ciro, Pay %, Marj %
                      </p>
                    </div>
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      {pivot2Categories.length} kategori
                    </span>
                  </div>

                  <CategoryShareChart
                    data={pivot2Categories.map((c) => ({
                      label: c.kategori,
                      netCiro: c.netCiro,
                      netKar: c.netKar,
                      share: c.share,
                      karMarji: c.karMarji,
                    }))}
                  />

                  <div className="mt-4 overflow-x-auto border-t border-slate-200 pt-3">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="py-2 pr-3 font-semibold">Kategori / Ürün</th>
                          <th className="py-2 px-2 text-right font-semibold">Adet</th>
                          <th className="py-2 px-2 text-right font-semibold">
                            {displayMode === 'share' ? 'Ciro Payı' : 'Net Ciro'}
                          </th>
                          <th className="py-2 px-2 text-right font-semibold">Net Kâr</th>
                          <th className="py-2 pl-2 text-right font-semibold">Marj %</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 tabular-nums">
                        {pivot2Categories.map((cat) => {
                          const isExpanded = !!expandedCategories[cat.kategori];
                          return (
                            <React.Fragment key={cat.kategori}>
                              <tr
                                onClick={() =>
                                  setExpandedCategories((prev) => ({
                                    ...prev,
                                    [cat.kategori]: !prev[cat.kategori],
                                  }))
                                }
                                className="cursor-pointer bg-slate-50/70 hover:bg-slate-100"
                              >
                                <td className="py-2 pr-3 font-semibold text-slate-900">
                                  <span className="inline-flex items-center gap-1.5">
                                    {isExpanded ? (
                                      <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
                                    ) : (
                                      <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
                                    )}
                                    {cat.kategori}
                                  </span>
                                </td>
                                <td className="py-2 px-2 text-right font-mono text-slate-700">
                                  {formatNumber(cat.adet)}
                                </td>
                                <td className="py-2 px-2 text-right font-mono font-medium text-slate-900">
                                  {displayMode === 'share'
                                    ? formatPercent(cat.share)
                                    : formatTRY(cat.netCiro)}
                                </td>
                                <td className="py-2 px-2 text-right font-mono text-emerald-700">
                                  {formatTRY(cat.netKar)}
                                </td>
                                <td className="py-2 pl-2 text-right font-mono text-slate-700">
                                  {formatPercent(cat.karMarji)}
                                </td>
                              </tr>
                              {isExpanded &&
                                cat.products.map((prod) => (
                                  <tr key={prod.urun} className="hover:bg-slate-50">
                                    <td className="py-1.5 pr-3 pl-7 text-slate-600">{prod.urun}</td>
                                    <td className="py-1.5 px-2 text-right font-mono text-slate-500">
                                      {formatNumber(prod.adet)}
                                    </td>
                                    <td className="py-1.5 px-2 text-right font-mono text-slate-700">
                                      {displayMode === 'share'
                                        ? formatPercent(prod.share)
                                        : formatTRY(prod.netCiro)}
                                    </td>
                                    <td className="py-1.5 px-2 text-right font-mono text-emerald-700">
                                      {formatTRY(prod.netKar)}
                                    </td>
                                    <td className="py-1.5 pl-2 text-right font-mono text-slate-500">
                                      {formatPercent(prod.karMarji)}
                                    </td>
                                  </tr>
                                ))}
                            </React.Fragment>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {/* PIVOT 3: Region x Channel Cross-Tab */}
              {(pivotFocus === 'all' || pivotFocus === 'p3') && (
                <section
                  className={`rounded-lg border border-slate-200 bg-white p-5 ${
                    pivotFocus === 'p3' ? 'xl:col-span-2' : ''
                  }`}
                >
                  <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <h2 className="text-base font-semibold text-slate-900">
                        Pivot 3 · Şehir / Bölge × Satış Kanalı Çapraz Tablosu
                      </h2>
                      <p className="text-xs text-slate-500">
                        Satır: Sehir_Bolge · Sütun: Kanal · Değer:{' '}
                        {displayMode === 'share' ? 'Satır Payı %' : 'Gerçekleşen Net Ciro (₺)'}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      {pivot3RegionChannel.rows.length} bölge
                    </span>
                  </div>

                  <RegionChannelChart
                    data={pivot3RegionChannel.rows}
                    channelKeys={[...CHANNELS]}
                  />

                  <div className="mt-4 overflow-x-auto border-t border-slate-200 pt-3">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="py-2 pr-3 font-semibold">Şehir / Bölge</th>
                          {CHANNELS.map((ch) => (
                            <th key={ch} className="py-2 px-2 text-right font-semibold whitespace-nowrap">
                              {ch}
                            </th>
                          ))}
                          <th className="py-2 pl-2 text-right font-semibold">Toplam</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 tabular-nums">
                        {pivot3RegionChannel.rows.map((row) => (
                          <tr key={row.region} className="hover:bg-slate-50">
                            <td className="py-2 pr-3 font-medium text-slate-800 whitespace-nowrap">
                              {row.region}
                            </td>
                            {row.channels.map((c) => (
                              <td key={c.channel} className="py-2 px-2 text-right font-mono text-slate-600">
                                {displayMode === 'share'
                                  ? formatPercent(c.share)
                                  : displayMode === 'trend'
                                    ? formatPercent(kpi.netCiro > 0 ? c.value / kpi.netCiro : 0)
                                    : formatTRY(c.value)}
                              </td>
                            ))}
                            <td className="py-2 pl-2 text-right font-mono font-semibold text-slate-900">
                              {displayMode === 'share'
                                ? formatPercent(row.grandShare)
                                : formatTRY(row.total)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="border-t-2 border-slate-300 bg-slate-50 font-semibold tabular-nums">
                          <td className="py-2 pr-3 text-slate-900">Genel Toplam</td>
                          {CHANNELS.map((ch) => (
                            <td key={ch} className="py-2 px-2 text-right font-mono text-slate-800">
                              {displayMode === 'share'
                                ? formatPercent(
                                    kpi.netCiro > 0
                                      ? (pivot3RegionChannel.channelTotals[ch] || 0) / kpi.netCiro
                                      : 0
                                  )
                                : formatTRY(pivot3RegionChannel.channelTotals[ch] || 0)}
                            </td>
                          ))}
                          <td className="py-2 pl-2 text-right font-mono text-slate-900">
                            {displayMode === 'share' ? '%100,0' : formatTRY(kpi.netCiro)}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </section>
              )}

              {/* PIVOT 4: Operational Risk (Cancellation & Return Rate) */}
              {(pivotFocus === 'all' || pivotFocus === 'p4') && (
                <section
                  className={`rounded-lg border border-slate-200 bg-white p-5 ${
                    pivotFocus === 'p4' ? 'xl:col-span-2' : ''
                  }`}
                >
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <h2 className="text-base font-semibold text-slate-900">
                        Pivot 4 · İptal ve İade Oranı (Operasyonel Risk)
                      </h2>
                      <p className="text-xs text-slate-500">
                        Sütun: Durum · Risk kıyaslaması için İşlem Durumu filtresi hariç analiz
                      </p>
                    </div>

                    <div className="flex items-center gap-1 rounded-md bg-slate-100 p-0.5">
                      {(
                        [
                          { id: 'Kanal', label: 'Kanal' },
                          { id: 'Kategori', label: 'Kategori' },
                          { id: 'Sehir_Bolge', label: 'Bölge' },
                          { id: 'Temsilci', label: 'Temsilci' },
                        ] as const
                      ).map((dim) => (
                        <button
                          key={dim.id}
                          type="button"
                          onClick={() => setRiskDimension(dim.id)}
                          className={`rounded px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            riskDimension === dim.id
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {dim.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <RiskStackedChart data={pivot4Risk} />

                  <div className="mt-4 overflow-x-auto border-t border-slate-200 pt-3">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="py-2 pr-3 font-semibold">{riskDimension}</th>
                          <th className="py-2 px-2 text-right font-semibold">Tamamlandı</th>
                          <th className="py-2 px-2 text-right font-semibold">İade</th>
                          <th className="py-2 px-2 text-right font-semibold">İptal</th>
                          <th className="py-2 px-2 text-right font-semibold">Toplam Risk %</th>
                          <th className="py-2 pl-2 text-right font-semibold">Kayıp Ciro</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 tabular-nums">
                        {pivot4Risk.map((row) => (
                          <tr key={row.label} className="hover:bg-slate-50">
                            <td className="py-2 pr-3 font-medium text-slate-800 whitespace-nowrap">
                              {row.label}
                            </td>
                            <td className="py-2 px-2 text-right font-mono text-emerald-700">
                              {row.completedCount}
                            </td>
                            <td className="py-2 px-2 text-right font-mono text-amber-700">
                              {row.returnedCount}
                            </td>
                            <td className="py-2 px-2 text-right font-mono text-red-600">
                              {row.cancelledCount}
                            </td>
                            <td
                              className={`py-2 px-2 text-right font-mono font-semibold ${
                                row.riskRate >= 0.2 ? 'text-red-600' : 'text-slate-800'
                              }`}
                            >
                              {formatPercent(row.riskRate)}
                            </td>
                            <td className="py-2 pl-2 text-right font-mono text-slate-700">
                              {formatTRY(row.lostRevenue)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
