import React, { useMemo, useState } from 'react';
import {
  REPS,
  SalesRecord,
  formatNumber,
  formatPercent,
  formatTRY,
} from '../data/salesData';

const DEFAULT_QUOTAS: Record<string, number> = {
  'Enes Öztürk': 1650000,
  'Selin Kaya': 1450000,
  'Mert Demir': 1350000,
  'Ayşe Yılmaz': 1350000,
  'Burak Arslan': 1250000,
};

export const RepQuotaView: React.FC<{ records: SalesRecord[] }> = ({ records }) => {
  const [quotas, setQuotas] = useState<Record<string, number>>(DEFAULT_QUOTAS);
  const [maxDiscountLimit, setMaxDiscountLimit] = useState<number>(12); // %
  const [baseCommissionPct, setBaseCommissionPct] = useState<number>(2.5); // %
  const [selectedRep, setSelectedRep] = useState<string>('Enes Öztürk');

  const repStats = useMemo(() => {
    const map = new Map<
      string,
      {
        totalOrders: number;
        completedOrders: number;
        riskOrders: number;
        adet: number;
        brutCiro: number;
        indirim: number;
        netCiro: number;
        netKar: number;
        topRegionMap: Record<string, number>;
        topCategoryMap: Record<string, number>;
      }
    >();

    for (const rep of REPS) {
      map.set(rep, {
        totalOrders: 0,
        completedOrders: 0,
        riskOrders: 0,
        adet: 0,
        brutCiro: 0,
        indirim: 0,
        netCiro: 0,
        netKar: 0,
        topRegionMap: {},
        topCategoryMap: {},
      });
    }

    for (const r of records) {
      if (!map.has(r.Temsilci)) {
        map.set(r.Temsilci, {
          totalOrders: 0,
          completedOrders: 0,
          riskOrders: 0,
          adet: 0,
          brutCiro: 0,
          indirim: 0,
          netCiro: 0,
          netKar: 0,
          topRegionMap: {},
          topCategoryMap: {},
        });
      }
      const b = map.get(r.Temsilci)!;
      b.totalOrders += 1;
      b.brutCiro += r.Brut_Tutar;
      b.indirim += r.Indirim_Tutari;
      if (r.Durum === 'Tamamlandı') {
        b.completedOrders += 1;
        b.adet += r.Adet;
        b.netCiro += r.Gerceklesen_Net_Ciro;
        b.netKar += r.Net_Kar;
        b.topRegionMap[r.Sehir_Bolge] = (b.topRegionMap[r.Sehir_Bolge] || 0) + r.Gerceklesen_Net_Ciro;
        b.topCategoryMap[r.Kategori] = (b.topCategoryMap[r.Kategori] || 0) + r.Gerceklesen_Net_Ciro;
      } else {
        b.riskOrders += 1;
      }
    }

    return Array.from(map.entries())
      .map(([rep, v]) => {
        const quota = quotas[rep] || 1300000;
        const attainment = quota > 0 ? v.netCiro / quota : 0;
        const avgDiscount = v.brutCiro > 0 ? v.indirim / v.brutCiro : 0;
        const karMarji = v.netCiro > 0 ? v.netKar / v.netCiro : 0;
        const riskRate = v.totalOrders > 0 ? v.riskOrders / v.totalOrders : 0;
        const multiplier = attainment >= 1 ? 1.25 : attainment >= 0.85 ? 1.0 : 0.75;
        const commission = v.netCiro * (baseCommissionPct / 100) * multiplier;
        const topRegion =
          Object.entries(v.topRegionMap).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';
        const topCategory =
          Object.entries(v.topCategoryMap).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';

        return {
          rep,
          ...v,
          quota,
          attainment,
          avgDiscount,
          karMarji,
          riskRate,
          multiplier,
          commission,
          topRegion,
          topCategory,
        };
      })
      .sort((a, b) => b.attainment - a.attainment);
  }, [records, quotas, baseCommissionPct]);

  const activeRepDetail = repStats.find((r) => r.rep === selectedRep) || repStats[0];

  const activeRepMonthly = useMemo(() => {
    if (!activeRepDetail) return [];
    const monthMap = new Map<string, { label: string; netCiro: number; netKar: number }>();
    for (const r of records) {
      if (r.Temsilci !== activeRepDetail.rep) continue;
      const prev = monthMap.get(r.AyKey) || { label: r.AyLabel, netCiro: 0, netKar: 0 };
      prev.netCiro += r.Gerceklesen_Net_Ciro;
      prev.netKar += r.Net_Kar;
      monthMap.set(r.AyKey, prev);
    }
    return Array.from(monthMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([key, v]) => ({ key, ...v }));
  }, [records, activeRepDetail]);

  const maxMonthlyRepCiro = Math.max(...activeRepMonthly.map((m) => m.netCiro), 1);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 space-y-6">
      {/* Configuration Header */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs text-slate-500">
              Performans Karnesi · Kota Gerçekleşme, İskonto Disiplini ve Prim Hakedişi
            </p>
            <h1 className="mt-0.5 text-xl font-bold text-slate-900">
              Satış Temsilcisi Kota &amp; Prim Yönetim Paneli
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 text-xs">
              <label htmlFor="disc-limit" className="font-medium text-slate-700 whitespace-nowrap">
                Maks. İskonto Eşiği (%):
              </label>
              <input
                id="disc-limit"
                type="number"
                min={5}
                max={25}
                step={0.5}
                value={maxDiscountLimit}
                onChange={(e) => setMaxDiscountLimit(Number(e.target.value) || 0)}
                className="w-16 rounded border border-slate-300 px-2 py-1 font-mono text-xs text-slate-900"
              />
            </div>

            <div className="flex items-center gap-2 text-xs">
              <label htmlFor="comm-rate" className="font-medium text-slate-700 whitespace-nowrap">
                Baz Prim Oranı (%):
              </label>
              <input
                id="comm-rate"
                type="number"
                min={0.5}
                max={10}
                step={0.5}
                value={baseCommissionPct}
                onChange={(e) => setBaseCommissionPct(Number(e.target.value) || 0)}
                className="w-16 rounded border border-slate-300 px-2 py-1 font-mono text-xs text-slate-900"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main Scorecard Table */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Temsilci Hedef Gerçekleşme ve Prim Tablosu
            </h2>
            <p className="text-xs text-slate-500">
              Kota tutarlarını doğrudan tablo üzerinden düzenleyebilir, satıra tıklayarak aylık detayı inceleyebilirsiniz.
            </p>
          </div>
          <span className="text-xs text-slate-500">
            Prim Katsayısı: ≥%100 Kota → 1.25× · %85–99 → 1.00× · &lt;%85 → 0.75×
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="py-2.5 px-3 font-semibold">Temsilci</th>
                <th className="py-2.5 px-3 text-right font-semibold">Yıllık Kota (₺)</th>
                <th className="py-2.5 px-3 text-right font-semibold">Net Ciro</th>
                <th className="py-2.5 px-3 font-semibold w-44">Kota Gerçekleşme</th>
                <th className="py-2.5 px-3 text-right font-semibold">Kâr Marjı</th>
                <th className="py-2.5 px-3 text-right font-semibold">Ort. İskonto</th>
                <th className="py-2.5 px-3 text-right font-semibold">İptal/İade</th>
                <th className="py-2.5 px-3 text-right font-semibold">Hakedilen Prim</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {repStats.map((row) => {
                const isSelected = activeRepDetail?.rep === row.rep;
                const overDiscount = row.avgDiscount * 100 > maxDiscountLimit;
                return (
                  <tr
                    key={row.rep}
                    onClick={() => setSelectedRep(row.rep)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-emerald-50/60' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-2.5 px-3 font-semibold text-slate-900 whitespace-nowrap">
                      {row.rep}
                    </td>
                    <td className="py-2.5 px-3 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="number"
                        step={50000}
                        min={100000}
                        value={row.quota}
                        onChange={(e) =>
                          setQuotas((prev) => ({
                            ...prev,
                            [row.rep]: Number(e.target.value) || 0,
                          }))
                        }
                        aria-label={`${row.rep} kotası`}
                        className="w-28 rounded border border-slate-200 bg-white px-2 py-1 text-right font-mono text-xs text-slate-800 focus:border-emerald-600 focus:outline-none"
                      />
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-medium text-slate-900 whitespace-nowrap">
                      {formatTRY(row.netCiro)}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2">
                        <div className="h-2 flex-1 rounded-xs bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full ${
                              row.attainment >= 1
                                ? 'bg-emerald-600'
                                : row.attainment >= 0.85
                                  ? 'bg-slate-700'
                                  : 'bg-amber-500'
                            }`}
                            style={{ width: `${Math.min(100, row.attainment * 100)}%` }}
                          />
                        </div>
                        <span
                          className={`font-mono font-semibold w-12 text-right ${
                            row.attainment >= 1 ? 'text-emerald-700' : 'text-slate-700'
                          }`}
                        >
                          {formatPercent(row.attainment)}
                        </span>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-emerald-700">
                      {formatPercent(row.karMarji)}
                    </td>
                    <td
                      className={`py-2.5 px-3 text-right font-mono ${
                        overDiscount ? 'text-red-600 font-semibold' : 'text-slate-700'
                      }`}
                    >
                      {formatPercent(row.avgDiscount)}
                      {overDiscount ? ' (Aşım)' : ''}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-slate-600">
                      {formatPercent(row.riskRate)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-semibold text-slate-900 whitespace-nowrap">
                      {formatTRY(row.commission)}
                      <span className="ml-1 text-[10px] font-normal text-slate-500">
                        ({row.multiplier.toFixed(2)}×)
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Selected Rep Deep-Dive */}
      {activeRepDetail && (
        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="mb-4 flex flex-col gap-2 border-b border-slate-100 pb-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Temsilci Detay Profili · {activeRepDetail.rep}
              </h2>
              <p className="text-xs text-slate-500">
                En Güçlü Bölge: {activeRepDetail.topRegion} · En Yüksek Kategori: {activeRepDetail.topCategory} · Toplam Satış Hacmi: {formatNumber(activeRepDetail.adet)} Adet
              </p>
            </div>
            <div className="font-mono text-xs text-slate-700 tabular-nums">
              {activeRepDetail.completedOrders} tamamlanan / {activeRepDetail.totalOrders} toplam işlem
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-12">
            {activeRepMonthly.map((m) => {
              const heightPct = (m.netCiro / maxMonthlyRepCiro) * 100;
              return (
                <div key={m.key} className="flex flex-col justify-end rounded border border-slate-100 bg-slate-50 p-2.5">
                  <div className="h-20 flex items-end mb-2">
                    <div
                      className="w-full rounded-xs bg-emerald-600 transition-all duration-200"
                      style={{ height: `${Math.max(4, heightPct)}%` }}
                    />
                  </div>
                  <p className="text-[11px] font-medium text-slate-600 truncate">{m.label}</p>
                  <p className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                    {formatTRY(m.netCiro)}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
