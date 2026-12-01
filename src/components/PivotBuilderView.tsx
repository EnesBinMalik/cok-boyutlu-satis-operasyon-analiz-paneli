import React, { useMemo, useState } from 'react';
import {
  SalesRecord,
  formatNumber,
  formatPercent,
  formatTRY,
} from '../data/salesData';

type DimensionField =
  | 'Sehir_Bolge'
  | 'Kategori'
  | 'Urun'
  | 'Kanal'
  | 'Temsilci'
  | 'Durum'
  | 'Ceyrek'
  | 'AyLabel';

type MetricField = 'Gerceklesen_Net_Ciro' | 'Brut_Tutar' | 'Net_Kar' | 'Adet' | 'Count';
type ShowAsMode = 'normal' | 'pct_grand' | 'pct_row' | 'pct_col';

const DIMENSIONS: { id: DimensionField; label: string }[] = [
  { id: 'Sehir_Bolge', label: 'Şehir / Bölge' },
  { id: 'Kategori', label: 'Kategori' },
  { id: 'Urun', label: 'Ürün' },
  { id: 'Kanal', label: 'Satış Kanalı' },
  { id: 'Temsilci', label: 'Temsilci' },
  { id: 'Durum', label: 'Durum' },
  { id: 'Ceyrek', label: 'Çeyrek (Q1–Q4)' },
  { id: 'AyLabel', label: 'Ay' },
];

const METRICS: { id: MetricField; label: string; isCurrency: boolean }[] = [
  { id: 'Gerceklesen_Net_Ciro', label: 'Gerçekleşen Net Ciro (₺)', isCurrency: true },
  { id: 'Brut_Tutar', label: 'Brüt Tutar (₺)', isCurrency: true },
  { id: 'Net_Kar', label: 'Net Kâr (₺)', isCurrency: true },
  { id: 'Adet', label: 'Satış Adedi', isCurrency: false },
  { id: 'Count', label: 'İşlem Sayısı (Say)', isCurrency: false },
];

export const PivotBuilderView: React.FC<{ records: SalesRecord[] }> = ({ records }) => {
  const [rowField, setRowField] = useState<DimensionField>('Temsilci');
  const [colField, setColField] = useState<DimensionField>('Kanal');
  const [metricField, setMetricField] = useState<MetricField>('Gerceklesen_Net_Ciro');
  const [showAs, setShowAs] = useState<ShowAsMode>('normal');
  const [onlyCompleted, setOnlyCompleted] = useState<boolean>(false);

  const metricMeta = METRICS.find((m) => m.id === metricField)!;

  const pivotResult = useMemo(() => {
    const source = onlyCompleted
      ? records.filter((r) => r.Durum === 'Tamamlandı')
      : records;

    const rowKeysSet = new Set<string>();
    const colKeysSet = new Set<string>();

    const extractValue = (r: SalesRecord): number => {
      if (metricField === 'Count') return 1;
      return r[metricField];
    };

    const matrix = new Map<string, Map<string, number>>();
    const rowTotals = new Map<string, number>();
    const colTotals = new Map<string, number>();
    let grandTotal = 0;

    for (const r of source) {
      const rk = String(r[rowField]);
      const ck = String(r[colField]);
      const val = extractValue(r);

      rowKeysSet.add(rk);
      colKeysSet.add(ck);

      if (!matrix.has(rk)) matrix.set(rk, new Map());
      const rowMap = matrix.get(rk)!;
      rowMap.set(ck, (rowMap.get(ck) || 0) + val);

      rowTotals.set(rk, (rowTotals.get(rk) || 0) + val);
      colTotals.set(ck, (colTotals.get(ck) || 0) + val);
      grandTotal += val;
    }

    const rowKeys = Array.from(rowKeysSet).sort((a, b) => {
      return (rowTotals.get(b) || 0) - (rowTotals.get(a) || 0);
    });
    const colKeys = Array.from(colKeysSet);

    return { rowKeys, colKeys, matrix, rowTotals, colTotals, grandTotal };
  }, [records, rowField, colField, metricField, onlyCompleted]);

  const formatCell = (val: number, rowTotal: number, colTotal: number, grandTotal: number) => {
    if (showAs === 'pct_grand') {
      return formatPercent(grandTotal > 0 ? val / grandTotal : 0);
    }
    if (showAs === 'pct_row') {
      return formatPercent(rowTotal > 0 ? val / rowTotal : 0);
    }
    if (showAs === 'pct_col') {
      return formatPercent(colTotal > 0 ? val / colTotal : 0);
    }
    return metricMeta.isCurrency ? formatTRY(val) : formatNumber(val);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 space-y-6">
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs text-slate-500">Etkileşimli PivotTable Laboratuvarı</p>
            <h1 className="mt-0.5 text-xl font-bold text-slate-900">
              Özel Pivot Tablo Kurucu (Alan Yerleşimi Simülatörü)
            </h1>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyCompleted}
              onChange={(e) => setOnlyCompleted(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
            />
            Sadece &quot;Tamamlandı&quot; İşlemleri Filtrele
          </label>
        </div>

        {/* Excel Pivot Field List Simulator Controls */}
        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-200 pt-5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="row-field" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Satırlar (Rows)
            </label>
            <select
              id="row-field"
              value={rowField}
              onChange={(e) => setRowField(e.target.value as DimensionField)}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            >
              {DIMENSIONS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="col-field" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Sütunlar (Columns)
            </label>
            <select
              id="col-field"
              value={colField}
              onChange={(e) => setColField(e.target.value as DimensionField)}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            >
              {DIMENSIONS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="val-field" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Değerler (Values)
            </label>
            <select
              id="val-field"
              value={metricField}
              onChange={(e) => setMetricField(e.target.value as MetricField)}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            >
              {METRICS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="show-as" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Değerleri Göster (Show Values As)
            </label>
            <select
              id="show-as"
              value={showAs}
              onChange={(e) => setShowAs(e.target.value as ShowAsMode)}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            >
              <option value="normal">Hesaplama Yok (Normal Değer)</option>
              <option value="pct_grand">Genel Toplam %</option>
              <option value="pct_row">Satır Toplamı %</option>
              <option value="pct_col">Sütun Toplamı %</option>
            </select>
          </div>
        </div>
      </div>

      {/* Generated Pivot Matrix */}
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs text-slate-600">
            <span className="font-semibold text-slate-900">Excel Karşılığı:</span> Satırlar:{' '}
            <span className="font-mono text-emerald-800">{rowField}</span> · Sütunlar:{' '}
            <span className="font-mono text-emerald-800">{colField}</span> · Değer:{' '}
            <span className="font-mono text-emerald-800">{metricField}</span>
          </div>
          <div className="font-mono text-xs text-slate-500 tabular-nums">
            {pivotResult.rowKeys.length} satır × {pivotResult.colKeys.length} sütun
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b-2 border-slate-300 bg-slate-50 text-slate-600">
                <th className="py-2.5 pr-4 pl-2 font-semibold whitespace-nowrap">
                  {DIMENSIONS.find((d) => d.id === rowField)?.label}
                </th>
                {pivotResult.colKeys.map((ck) => (
                  <th key={ck} className="py-2.5 px-3 text-right font-semibold whitespace-nowrap">
                    {ck}
                  </th>
                ))}
                <th className="py-2.5 pr-2 pl-3 text-right font-bold text-slate-900 whitespace-nowrap">
                  Genel Toplam
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {pivotResult.rowKeys.map((rk) => {
                const rowMap = pivotResult.matrix.get(rk)!;
                const rowTotal = pivotResult.rowTotals.get(rk) || 0;
                return (
                  <tr key={rk} className="hover:bg-slate-50">
                    <td className="py-2 pr-4 pl-2 font-medium text-slate-900 whitespace-nowrap">
                      {rk}
                    </td>
                    {pivotResult.colKeys.map((ck) => {
                      const val = rowMap.get(ck) || 0;
                      const colTotal = pivotResult.colTotals.get(ck) || 0;
                      return (
                        <td key={ck} className="py-2 px-3 text-right font-mono text-slate-700 whitespace-nowrap">
                          {val === 0 && showAs === 'normal'
                            ? '—'
                            : formatCell(val, rowTotal, colTotal, pivotResult.grandTotal)}
                        </td>
                      );
                    })}
                    <td className="py-2 pr-2 pl-3 text-right font-mono font-semibold text-slate-900 bg-slate-50/70 whitespace-nowrap">
                      {formatCell(rowTotal, rowTotal, pivotResult.grandTotal, pivotResult.grandTotal)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-300 bg-slate-50 font-semibold tabular-nums">
                <td className="py-2.5 pr-4 pl-2 text-slate-900">Genel Toplam</td>
                {pivotResult.colKeys.map((ck) => {
                  const colTotal = pivotResult.colTotals.get(ck) || 0;
                  return (
                    <td key={ck} className="py-2.5 px-3 text-right font-mono text-slate-900 whitespace-nowrap">
                      {formatCell(colTotal, pivotResult.grandTotal, colTotal, pivotResult.grandTotal)}
                    </td>
                  );
                })}
                <td className="py-2.5 pr-2 pl-3 text-right font-mono font-bold text-emerald-800 whitespace-nowrap">
                  {showAs === 'normal'
                    ? metricMeta.isCurrency
                      ? formatTRY(pivotResult.grandTotal)
                      : formatNumber(pivotResult.grandTotal)
                    : '%100,0'}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};
