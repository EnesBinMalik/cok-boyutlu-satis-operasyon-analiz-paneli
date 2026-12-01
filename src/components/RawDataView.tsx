import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Plus, RotateCcw, Search, Trash2 } from 'lucide-react';
import {
  CATEGORIES,
  CHANNELS,
  MONTHS_TR,
  REGIONS,
  REPS,
  STATUSES,
  SalesRecord,
  TransactionStatus,
  exportSalesToCsv,
  exportSampleToTsv,
  formatDateTR,
  formatPercent,
  formatTRY,
} from '../data/salesData';

type SortKey = 'Tarih' | 'Adet' | 'Birim_Fiyat' | 'Net_Ciro' | 'Net_Kar';

interface RawDataViewProps {
  records: SalesRecord[];
  onAddRecord: (record: SalesRecord) => void;
  onDeleteRecord: (id: string) => void;
  onResetRecords: () => void;
  hasCustomRecords: boolean;
}

export const RawDataView: React.FC<RawDataViewProps> = ({
  records,
  onAddRecord,
  onDeleteRecord,
  onResetRecords,
  hasCustomRecords,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Tümü' | TransactionStatus>('Tümü');
  const [showHelperCols, setShowHelperCols] = useState(true);
  const [sortKey, setSortKey] = useState<SortKey>('Tarih');
  const [sortDesc, setSortDesc] = useState(true);
  const [copiedSample, setCopiedSample] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);

  // Add transaction form state
  const [newTarih, setNewTarih] = useState('2026-12-01');
  const [newRegion, setNewRegion] = useState<string>(REGIONS[0]);
  const [newCategory, setNewCategory] = useState<string>(CATEGORIES[0]);
  const [newUrun, setNewUrun] = useState('ProBook 15 İş İstasyonu');
  const [newKanal, setNewKanal] = useState<string>(CHANNELS[0]);
  const [newTemsilci, setNewTemsilci] = useState<string>(REPS[0]);
  const [newAdet, setNewAdet] = useState<number>(5);
  const [newFiyat, setNewFiyat] = useState<number>(38500);
  const [newMaliyet, setNewMaliyet] = useState<number>(29800);
  const [newIndirim, setNewIndirim] = useState<number>(10);
  const [newDurum, setNewDurum] = useState<TransactionStatus>('Tamamlandı');

  const filtered = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('tr-TR');
    return records
      .filter((r) => {
        if (statusFilter !== 'Tümü' && r.Durum !== statusFilter) return false;
        if (!q) return true;
        return (
          r.id.toLowerCase().includes(q) ||
          r.Sehir_Bolge.toLocaleLowerCase('tr-TR').includes(q) ||
          r.Kategori.toLocaleLowerCase('tr-TR').includes(q) ||
          r.Urun.toLocaleLowerCase('tr-TR').includes(q) ||
          r.Kanal.toLocaleLowerCase('tr-TR').includes(q) ||
          r.Temsilci.toLocaleLowerCase('tr-TR').includes(q)
        );
      })
      .sort((a, b) => {
        const mul = sortDesc ? -1 : 1;
        if (sortKey === 'Tarih') return a.Tarih.localeCompare(b.Tarih) * mul;
        return (a[sortKey] - b[sortKey]) * mul;
      });
  }, [records, search, statusFilter, sortKey, sortDesc]);

  const handleDownloadCsv = () => {
    const csv = exportSalesToCsv(records);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tblSatislar_Enes_Ozturk_HamVeri.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyTsv = async () => {
    const tsv = exportSampleToTsv(records);
    await navigator.clipboard.writeText(tsv);
    setCopiedSample(true);
    setTimeout(() => setCopiedSample(false), 2000);
  };

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDesc(!sortDesc);
    } else {
      setSortKey(key);
      setSortDesc(true);
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ayKey = newTarih.slice(0, 7);
    const monthMeta = MONTHS_TR.find((m) => m.key === ayKey) || MONTHS_TR[11];
    const adet = Math.max(1, Math.round(newAdet));
    const fiyat = Math.max(1, Math.round(newFiyat));
    const maliyet = Math.max(0, Math.round(newMaliyet));
    const indirimOrani = Math.min(0.5, Math.max(0, newIndirim / 100));

    const Brut_Tutar = adet * fiyat;
    const Indirim_Tutari = Math.round(Brut_Tutar * indirimOrani);
    const Net_Ciro = Brut_Tutar - Indirim_Tutari;
    const isCompleted = newDurum === 'Tamamlandı';
    const Gerceklesen_Net_Ciro = isCompleted ? Net_Ciro : 0;
    const Toplam_Maliyet = isCompleted ? adet * maliyet : 0;
    const Net_Kar = Gerceklesen_Net_Ciro - Toplam_Maliyet;

    const record: SalesRecord = {
      id: `TRX-Y${Date.now().toString().slice(-4)}`,
      Tarih: newTarih,
      AyKey: monthMeta.key,
      AyLabel: `${monthMeta.short} 2026`,
      Ceyrek: monthMeta.quarter,
      Sehir_Bolge: newRegion,
      Kategori: newCategory,
      Urun: newUrun.trim() || 'Özel Ürün',
      Kanal: newKanal,
      Temsilci: newTemsilci,
      Adet: adet,
      Birim_Fiyat: fiyat,
      Birim_Maliyet: maliyet,
      Indirim_Orani: indirimOrani,
      Durum: newDurum,
      Brut_Tutar,
      Indirim_Tutari,
      Net_Ciro,
      Gerceklesen_Net_Ciro,
      Toplam_Maliyet,
      Net_Kar,
    };

    onAddRecord(record);
    setShowAddForm(false);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 space-y-5">
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs text-slate-500">
              Excel Tablo Adı: tblSatislar · {records.length} İşlem Kaydı · UTF-8 BOM (;) CSV
            </p>
            <h1 className="mt-0.5 text-xl font-bold text-slate-900">
              Ham İşlem Kayıtları ve Canlı Veri Yönetimi
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(!showAddForm)}
              className="inline-flex items-center gap-1.5 rounded-md border border-emerald-700 bg-white px-3.5 py-2 text-xs font-medium text-emerald-800 hover:bg-emerald-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Yeni İşlem Ekle
            </button>
            {hasCustomRecords && (
              <button
                type="button"
                onClick={onResetRecords}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Varsayılana Dön
              </button>
            )}
            <button
              type="button"
              onClick={handleCopyTsv}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedSample ? (
                <Check className="h-3.5 w-3.5 text-emerald-700" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              {copiedSample ? '15 Satır Kopyalandı' : 'Örnek 15 Satırı Kopyala'}
            </button>
            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-1.5 rounded-md bg-emerald-700 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              CSV İndir ({records.length} Satır)
            </button>
          </div>
        </div>

        {/* Add New Transaction Drawer */}
        {showAddForm && (
          <form
            onSubmit={handleAddSubmit}
            className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-200 pt-4 sm:grid-cols-3 lg:grid-cols-6"
          >
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">Tarih</label>
              <input
                type="date"
                min="2026-01-01"
                max="2026-12-31"
                value={newTarih}
                onChange={(e) => setNewTarih(e.target.value)}
                required
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Şehir / Bölge
              </label>
              <select
                value={newRegion}
                onChange={(e) => setNewRegion(e.target.value)}
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
              >
                {REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">Kategori</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">Ürün Adı</label>
              <input
                type="text"
                value={newUrun}
                onChange={(e) => setNewUrun(e.target.value)}
                required
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">Kanal</label>
              <select
                value={newKanal}
                onChange={(e) => setNewKanal(e.target.value)}
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
              >
                {CHANNELS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">Temsilci</label>
              <select
                value={newTemsilci}
                onChange={(e) => setNewTemsilci(e.target.value)}
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
              >
                {REPS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">Adet</label>
              <input
                type="number"
                min={1}
                value={newAdet}
                onChange={(e) => setNewAdet(Number(e.target.value))}
                required
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Birim Fiyat (₺)
              </label>
              <input
                type="number"
                min={1}
                value={newFiyat}
                onChange={(e) => setNewFiyat(Number(e.target.value))}
                required
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Birim Maliyet (₺)
              </label>
              <input
                type="number"
                min={0}
                value={newMaliyet}
                onChange={(e) => setNewMaliyet(Number(e.target.value))}
                required
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                İndirim (%)
              </label>
              <input
                type="number"
                min={0}
                max={50}
                value={newIndirim}
                onChange={(e) => setNewIndirim(Number(e.target.value))}
                required
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">Durum</label>
              <select
                value={newDurum}
                onChange={(e) => setNewDurum(e.target.value as TransactionStatus)}
                className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end gap-2">
              <button
                type="submit"
                className="w-full rounded bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-800 cursor-pointer"
              >
                Tabloya Ekle
              </button>
            </div>
          </form>
        )}

        {/* Filter & Search Toolbar */}
        <div className="mt-4 flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Ürün, şehir, kanal veya temsilci ara..."
              className="w-full rounded-md border border-slate-300 bg-white py-2 pr-3 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 rounded-md bg-slate-100 p-1">
              {(['Tümü', 'Tamamlandı', 'İptal', 'İade'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    statusFilter === st
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer whitespace-nowrap">
              <input
                type="checkbox"
                checked={showHelperCols}
                onChange={(e) => setShowHelperCols(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
              />
              Excel Yardımcı Sütunları Göster
            </label>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">ID</th>
                <th
                  onClick={() => toggleSort('Tarih')}
                  className="py-2.5 px-3 font-semibold whitespace-nowrap cursor-pointer hover:text-slate-900"
                >
                  Tarih {sortKey === 'Tarih' ? (sortDesc ? '↓' : '↑') : ''}
                </th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Sehir_Bolge</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Kategori</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Urun</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Kanal</th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Temsilci</th>
                <th
                  onClick={() => toggleSort('Adet')}
                  className="py-2.5 px-3 text-right font-semibold whitespace-nowrap cursor-pointer hover:text-slate-900"
                >
                  Adet {sortKey === 'Adet' ? (sortDesc ? '↓' : '↑') : ''}
                </th>
                <th
                  onClick={() => toggleSort('Birim_Fiyat')}
                  className="py-2.5 px-3 text-right font-semibold whitespace-nowrap cursor-pointer hover:text-slate-900"
                >
                  Birim_Fiyat {sortKey === 'Birim_Fiyat' ? (sortDesc ? '↓' : '↑') : ''}
                </th>
                <th className="py-2.5 px-3 text-right font-semibold whitespace-nowrap">
                  Indirim_Orani
                </th>
                <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Durum</th>
                {showHelperCols && (
                  <>
                    <th
                      onClick={() => toggleSort('Net_Ciro')}
                      className="py-2.5 px-3 text-right font-semibold text-emerald-800 whitespace-nowrap cursor-pointer"
                    >
                      Gerçekleşen Net Ciro
                    </th>
                    <th
                      onClick={() => toggleSort('Net_Kar')}
                      className="py-2.5 px-3 text-right font-semibold text-emerald-800 whitespace-nowrap cursor-pointer"
                    >
                      Net Kâr
                    </th>
                  </>
                )}
                <th className="py-2.5 px-3 text-right font-semibold whitespace-nowrap">Sil</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {filtered.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50">
                  <td className="py-2 px-3 font-mono text-slate-500 whitespace-nowrap">{r.id}</td>
                  <td className="py-2 px-3 font-mono text-slate-700 whitespace-nowrap">
                    {formatDateTR(r.Tarih)}
                  </td>
                  <td className="py-2 px-3 text-slate-800 whitespace-nowrap">{r.Sehir_Bolge}</td>
                  <td className="py-2 px-3 text-slate-700 whitespace-nowrap">{r.Kategori}</td>
                  <td className="py-2 px-3 text-slate-900 font-medium whitespace-nowrap">{r.Urun}</td>
                  <td className="py-2 px-3 text-slate-700 whitespace-nowrap">{r.Kanal}</td>
                  <td className="py-2 px-3 text-slate-700 whitespace-nowrap">{r.Temsilci}</td>
                  <td className="py-2 px-3 text-right font-mono text-slate-800">{r.Adet}</td>
                  <td className="py-2 px-3 text-right font-mono text-slate-800 whitespace-nowrap">
                    {formatTRY(r.Birim_Fiyat)}
                  </td>
                  <td className="py-2 px-3 text-right font-mono text-slate-600">
                    {formatPercent(r.Indirim_Orani, 0)}
                  </td>
                  <td className="py-2 px-3 whitespace-nowrap">
                    <span
                      className={`font-medium ${
                        r.Durum === 'Tamamlandı'
                          ? 'text-emerald-700'
                          : r.Durum === 'İade'
                            ? 'text-amber-700'
                            : 'text-red-600'
                      }`}
                    >
                      {r.Durum}
                    </span>
                  </td>
                  {showHelperCols && (
                    <>
                      <td className="py-2 px-3 text-right font-mono text-slate-900 whitespace-nowrap">
                        {formatTRY(r.Gerceklesen_Net_Ciro)}
                      </td>
                      <td className="py-2 px-3 text-right font-mono text-emerald-700 whitespace-nowrap">
                        {formatTRY(r.Net_Kar)}
                      </td>
                    </>
                  )}
                  <td className="py-2 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => onDeleteRecord(r.id)}
                      title={`${r.id} kaydını sil`}
                      className="text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5 inline" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="p-8 text-center text-sm text-slate-500">
            Arama kriterine uygun işlem kaydı bulunamadı.
          </div>
        )}
      </div>
    </div>
  );
};
