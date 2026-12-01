import React, { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  CATEGORIES,
  CHANNELS,
  SalesRecord,
  formatPercent,
  formatTRY,
} from '../data/salesData';

export const ScenarioSimulatorView: React.FC<{ records: SalesRecord[] }> = ({ records }) => {
  const [scopeType, setScopeType] = useState<'ALL' | 'Kategori' | 'Kanal'>('ALL');
  const [scopeValue, setScopeValue] = useState<string>('Elektronik');

  const [priceDeltaPct, setPriceDeltaPct] = useState<number>(0); // -10% .. +20%
  const [discountDeltaPts, setDiscountDeltaPts] = useState<number>(0); // -10 .. +10 percentage points
  const [costDeltaPct, setCostDeltaPct] = useState<number>(0); // -15% .. +15%
  const [recoveryRatePct, setRecoveryRatePct] = useState<number>(0); // 0% .. 80% of cancelled/returned converted

  const resetScenario = () => {
    setPriceDeltaPct(0);
    setDiscountDeltaPts(0);
    setCostDeltaPct(0);
    setRecoveryRatePct(0);
  };

  const applyPreset = (preset: 'profit' | 'growth' | 'ops') => {
    if (preset === 'profit') {
      setPriceDeltaPct(5);
      setDiscountDeltaPts(-3);
      setCostDeltaPct(-4);
      setRecoveryRatePct(25);
    } else if (preset === 'growth') {
      setPriceDeltaPct(-4);
      setDiscountDeltaPts(4);
      setCostDeltaPct(-2);
      setRecoveryRatePct(15);
    } else {
      setPriceDeltaPct(0);
      setDiscountDeltaPts(-2);
      setCostDeltaPct(0);
      setRecoveryRatePct(60);
    }
  };

  const scopedRecords = useMemo(() => {
    if (scopeType === 'ALL') return records;
    return records.filter((r) => r[scopeType] === scopeValue);
  }, [records, scopeType, scopeValue]);

  const simulation = useMemo(() => {
    let baseNetCiro = 0;
    let baseCost = 0;
    let baseNetKar = 0;
    let baseLostCiro = 0;

    let simNetCiro = 0;
    let simCost = 0;
    let simNetKar = 0;

    // Bridge decomposition
    let deltaFromPrice = 0;
    let deltaFromDiscount = 0;
    let deltaFromCost = 0;
    let deltaFromRecovery = 0;

    const categoryImpact = new Map<
      string,
      { baseNet: number; simNet: number; baseKar: number; simKar: number }
    >();

    const recoveryFactor = recoveryRatePct / 100;

    for (const r of scopedRecords) {
      const catBucket = categoryImpact.get(r.Kategori) || {
        baseNet: 0,
        simNet: 0,
        baseKar: 0,
        simKar: 0,
      };

      const newUnitPrice = r.Birim_Fiyat * (1 + priceDeltaPct / 100);
      const newDiscountRate = Math.min(0.4, Math.max(0, r.Indirim_Orani + discountDeltaPts / 100));
      const newUnitCost = r.Birim_Maliyet * (1 + costDeltaPct / 100);

      const newNetPerOrder = r.Adet * newUnitPrice * (1 - newDiscountRate);
      const newCostPerOrder = r.Adet * newUnitCost;

      if (r.Durum === 'Tamamlandı') {
        baseNetCiro += r.Gerceklesen_Net_Ciro;
        baseCost += r.Toplam_Maliyet;
        baseNetKar += r.Net_Kar;

        simNetCiro += newNetPerOrder;
        simCost += newCostPerOrder;
        const rowSimKar = newNetPerOrder - newCostPerOrder;
        simNetKar += rowSimKar;

        // Isolate components on profit
        const netAtNewPriceOldDisc = r.Adet * newUnitPrice * (1 - r.Indirim_Orani);
        deltaFromPrice += netAtNewPriceOldDisc - r.Gerceklesen_Net_Ciro;
        deltaFromDiscount += newNetPerOrder - netAtNewPriceOldDisc;
        deltaFromCost += r.Toplam_Maliyet - newCostPerOrder;

        catBucket.baseNet += r.Gerceklesen_Net_Ciro;
        catBucket.baseKar += r.Net_Kar;
        catBucket.simNet += newNetPerOrder;
        catBucket.simKar += rowSimKar;
      } else {
        baseLostCiro += r.Net_Ciro;
        const recoveredNet = newNetPerOrder * recoveryFactor;
        const recoveredCost = newCostPerOrder * recoveryFactor;
        const recoveredKar = recoveredNet - recoveredCost;

        simNetCiro += recoveredNet;
        simCost += recoveredCost;
        simNetKar += recoveredKar;
        deltaFromRecovery += recoveredKar;

        catBucket.simNet += recoveredNet;
        catBucket.simKar += recoveredKar;
      }

      categoryImpact.set(r.Kategori, catBucket);
    }

    const baseMargin = baseNetCiro > 0 ? baseNetKar / baseNetCiro : 0;
    const simMargin = simNetCiro > 0 ? simNetKar / simNetCiro : 0;

    return {
      baseNetCiro,
      baseCost,
      baseNetKar,
      baseMargin,
      baseLostCiro,
      simNetCiro,
      simCost,
      simNetKar,
      simMargin,
      netCiroDelta: simNetCiro - baseNetCiro,
      netKarDelta: simNetKar - baseNetKar,
      deltaFromPrice,
      deltaFromDiscount,
      deltaFromCost,
      deltaFromRecovery,
      categories: Array.from(categoryImpact.entries())
        .map(([kategori, v]) => ({ kategori, ...v, deltaKar: v.simKar - v.baseKar }))
        .sort((a, b) => b.deltaKar - a.deltaKar),
    };
  }, [scopedRecords, priceDeltaPct, discountDeltaPts, costDeltaPct, recoveryRatePct]);

  const bridgeItems = [
    { label: 'Fiyat Etkisi', value: simulation.deltaFromPrice },
    { label: 'İndirim Disiplini', value: simulation.deltaFromDiscount },
    { label: 'Maliyet Değişimi', value: simulation.deltaFromCost },
    { label: 'İptal/İade Kurtarma', value: simulation.deltaFromRecovery },
  ];
  const maxAbsBridge = Math.max(...bridgeItems.map((b) => Math.abs(b.value)), 1);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 space-y-6">
      {/* Header + Presets */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs text-slate-500">
              Excel Durum Çözümlemesi (What-If Sensitivity Analysis) · {scopedRecords.length} İşlem
            </p>
            <h1 className="mt-0.5 text-xl font-bold text-slate-900">
              Kârlılık, İndirim ve Operasyonel Kurtarma Simülatörü
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => applyPreset('profit')}
              className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap cursor-pointer"
            >
              Kâr Odaklı Sıkılaşma
            </button>
            <button
              type="button"
              onClick={() => applyPreset('ops')}
              className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap cursor-pointer"
            >
              İade Kurtarma Senaryosu
            </button>
            <button
              type="button"
              onClick={() => applyPreset('growth')}
              className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap cursor-pointer"
            >
              Hacim Kampanyası
            </button>
            <button
              type="button"
              onClick={resetScenario}
              className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Sıfırla
            </button>
          </div>
        </div>

        {/* Scope Selector + 4 Sliders */}
        <div className="mt-5 grid grid-cols-1 gap-5 border-t border-slate-200 pt-5 lg:grid-cols-5">
          <div className="space-y-2">
            <label htmlFor="sim-scope" className="block text-xs font-semibold text-slate-700">
              Simülasyon Kapsamı
            </label>
            <select
              id="sim-scope"
              value={scopeType}
              onChange={(e) => {
                const next = e.target.value as 'ALL' | 'Kategori' | 'Kanal';
                setScopeType(next);
                if (next === 'Kategori') setScopeValue(CATEGORIES[0]);
                if (next === 'Kanal') setScopeValue(CHANNELS[0]);
              }}
              className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
            >
              <option value="ALL">Tüm Şirket (Genel)</option>
              <option value="Kategori">Kategori Bazlı</option>
              <option value="Kanal">Kanal Bazlı</option>
            </select>
            {scopeType !== 'ALL' && (
              <select
                value={scopeValue}
                onChange={(e) => setScopeValue(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
              >
                {(scopeType === 'Kategori' ? CATEGORIES : CHANNELS).map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="font-medium text-slate-700">Birim Fiyat Değişimi</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {priceDeltaPct > 0 ? `+${priceDeltaPct}%` : `${priceDeltaPct}%`}
              </span>
            </div>
            <input
              type="range"
              min={-10}
              max={20}
              step={1}
              value={priceDeltaPct}
              onChange={(e) => setPriceDeltaPct(Number(e.target.value))}
              className="w-full accent-emerald-700 cursor-pointer"
            />
            <p className="mt-1 text-[11px] text-slate-500">Liste fiyatlarına % zam/indirim</p>
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="font-medium text-slate-700">İndirim Oranı Farkı</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {discountDeltaPts > 0 ? `+${discountDeltaPts} puan` : `${discountDeltaPts} puan`}
              </span>
            </div>
            <input
              type="range"
              min={-10}
              max={10}
              step={1}
              value={discountDeltaPts}
              onChange={(e) => setDiscountDeltaPts(Number(e.target.value))}
              className="w-full accent-emerald-700 cursor-pointer"
            />
            <p className="mt-1 text-[11px] text-slate-500">Negatif değer iskontoyu azaltır</p>
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="font-medium text-slate-700">Birim Maliyet Değişimi</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {costDeltaPct > 0 ? `+${costDeltaPct}%` : `${costDeltaPct}%`}
              </span>
            </div>
            <input
              type="range"
              min={-15}
              max={15}
              step={1}
              value={costDeltaPct}
              onChange={(e) => setCostDeltaPct(Number(e.target.value))}
              className="w-full accent-slate-800 cursor-pointer"
            />
            <p className="mt-1 text-[11px] text-slate-500">Tedarik / lisans maliyeti duyarlılığı</p>
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="font-medium text-slate-700">İptal/İade Kurtarma</span>
              <span className="font-mono font-semibold text-emerald-700 tabular-nums">
                %{recoveryRatePct}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={80}
              step={5}
              value={recoveryRatePct}
              onChange={(e) => setRecoveryRatePct(Number(e.target.value))}
              className="w-full accent-emerald-700 cursor-pointer"
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Kayıp cirodan ({formatTRY(simulation.baseLostCiro)}) geri kazanım
            </p>
          </div>
        </div>
      </section>

      {/* Before vs After KPI Comparison */}
      <section className="rounded-lg border border-slate-200 bg-white">
        <div className="grid grid-cols-1 divide-y divide-slate-200 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">Simüle Edilen Net Ciro</p>
            <p className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {formatTRY(simulation.simNetCiro)}
            </p>
            <p
              className={`mt-1 font-mono text-xs tabular-nums ${
                simulation.netCiroDelta >= 0 ? 'text-emerald-700' : 'text-red-600'
              }`}
            >
              Mevcut: {formatTRY(simulation.baseNetCiro)} ({simulation.netCiroDelta >= 0 ? '+' : ''}
              {formatTRY(simulation.netCiroDelta)})
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">Simüle Edilen Net Kâr</p>
            <p className="mt-1.5 font-mono text-2xl font-semibold text-emerald-700 tabular-nums">
              {formatTRY(simulation.simNetKar)}
            </p>
            <p
              className={`mt-1 font-mono text-xs tabular-nums ${
                simulation.netKarDelta >= 0 ? 'text-emerald-700' : 'text-red-600'
              }`}
            >
              Mevcut: {formatTRY(simulation.baseNetKar)} ({simulation.netKarDelta >= 0 ? '+' : ''}
              {formatTRY(simulation.netKarDelta)})
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">Yeni Kâr Marjı</p>
            <p className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {formatPercent(simulation.simMargin)}
            </p>
            <p className="mt-1 font-mono text-xs text-slate-500 tabular-nums">
              Baz Marj: {formatPercent(simulation.baseMargin)} (
              {simulation.simMargin - simulation.baseMargin >= 0 ? '+' : ''}
              {((simulation.simMargin - simulation.baseMargin) * 100).toFixed(1)} puan)
            </p>
          </div>

          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">Kâr Büyüme Oranı</p>
            <p
              className={`mt-1.5 font-mono text-2xl font-semibold tabular-nums ${
                simulation.netKarDelta >= 0 ? 'text-emerald-700' : 'text-red-600'
              }`}
            >
              {simulation.baseNetKar > 0
                ? `${simulation.netKarDelta >= 0 ? '+' : ''}${formatPercent(
                    simulation.netKarDelta / simulation.baseNetKar
                  )}`
                : '%0,0'}
            </p>
            <p className="mt-1 text-xs text-slate-500">Baz net kâra göre değişim</p>
          </div>
        </div>
      </section>

      {/* Profit Bridge Breakdown & Category Sensitivity Table */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-lg border border-slate-200 bg-white p-5 lg:col-span-5">
          <div className="mb-4 border-b border-slate-100 pb-3">
            <h2 className="text-base font-semibold text-slate-900">
              Net Kâr Farkı Ayrıştırması (Etki Köprüsü)
            </h2>
            <p className="text-xs text-slate-500">
              Her parametrenin toplam net kâr değişimine TL cinsinden katkısı
            </p>
          </div>

          <div className="space-y-4">
            {bridgeItems.map((item) => {
              const pct = (Math.abs(item.value) / maxAbsBridge) * 100;
              const isPos = item.value >= 0;
              return (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="font-medium text-slate-800">{item.label}</span>
                    <span
                      className={`font-mono font-semibold tabular-nums ${
                        item.value === 0
                          ? 'text-slate-400'
                          : isPos
                            ? 'text-emerald-700'
                            : 'text-red-600'
                      }`}
                    >
                      {item.value > 0 ? `+${formatTRY(item.value)}` : formatTRY(item.value)}
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-xs bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-200 ${
                        isPos ? 'bg-emerald-600' : 'bg-red-600'
                      }`}
                      style={{ width: `${item.value === 0 ? 0 : Math.max(3, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5 lg:col-span-7">
          <div className="mb-4 border-b border-slate-100 pb-3">
            <h2 className="text-base font-semibold text-slate-900">
              Kategori Bazlı Senaryo Etkisi (Önce / Sonra)
            </h2>
            <p className="text-xs text-slate-500">
              Seçili parametrelerin her ürün grubundaki kâr değişimi
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-3 font-semibold">Kategori</th>
                  <th className="py-2 px-2 text-right font-semibold">Mevcut Net Kâr</th>
                  <th className="py-2 px-2 text-right font-semibold">Simüle Net Kâr</th>
                  <th className="py-2 pl-2 text-right font-semibold">Net Fark (₺)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {simulation.categories.map((c) => (
                  <tr key={c.kategori} className="hover:bg-slate-50">
                    <td className="py-2.5 pr-3 font-medium text-slate-900">{c.kategori}</td>
                    <td className="py-2.5 px-2 text-right font-mono text-slate-600">
                      {formatTRY(c.baseKar)}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono font-medium text-slate-900">
                      {formatTRY(c.simKar)}
                    </td>
                    <td
                      className={`py-2.5 pl-2 text-right font-mono font-semibold ${
                        c.deltaKar === 0
                          ? 'text-slate-400'
                          : c.deltaKar > 0
                            ? 'text-emerald-700'
                            : 'text-red-600'
                      }`}
                    >
                      {c.deltaKar > 0 ? `+${formatTRY(c.deltaKar)}` : formatTRY(c.deltaKar)}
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
