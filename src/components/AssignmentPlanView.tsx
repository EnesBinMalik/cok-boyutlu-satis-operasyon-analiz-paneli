import React, { useEffect, useState } from 'react';
import { Check, CheckSquare, Copy, Square } from 'lucide-react';
import {
  CALCULATED_FIELDS,
  DASHBOARD_ZONES,
  PIVOT_DESIGNS,
  RAW_SCHEMA_COLUMNS,
  ROADMAP_STEPS,
} from '../data/assignmentPlan';

export const AssignmentPlanView: React.FC = () => {
  const [formulaLang, setFormulaLang] = useState<'TR' | 'EN'>('TR');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [completedTasks, setCompletedTasks] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('enes_excel_pivot_checklist');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('enes_excel_pivot_checklist', JSON.stringify(completedTasks));
    } catch {
      // ignore storage quota errors
    }
  }, [completedTasks]);

  const toggleTask = (key: string) => {
    setCompletedTasks((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const copyFormula = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const totalChecklistItems = ROADMAP_STEPS.reduce((acc, s) => acc + s.tasks.length, 0);
  const doneChecklistItems = Object.values(completedTasks).filter(Boolean).length;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 space-y-8">
      {/* Header Overview */}
      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>Proje Ödevi Planı</span>
              <span aria-hidden="true">·</span>
              <span>Bilgisayar Programcılığı Portföy Çalışması</span>
              <span aria-hidden="true">·</span>
              <span>Hazırlanan Kişi: Enes Öztürk</span>
            </div>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">
              Excel PivotTable Mimari Rehberi ve Uygulama Planı
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
              Bu plan, ham işlem kayıtlarını Microsoft Excel üzerinde dinamik bir Excel Tablosu
              (tblSatislar) yapısına dönüştürüp; 4 farklı Pivot Tablo, Hesaplanmış Alanlar, Dilimleyiciler
              (Slicers), Zaman Çizelgesi (Timeline) ve tek sayfalık 16:9 Karar Destek Ekranı kurgulamanız
              için baştan sona hazırlanmış teknik yol haritasıdır.
            </p>
          </div>
          <div className="shrink-0 text-left sm:text-right">
            <p className="text-xs text-slate-500">Uygulama İlerlemesi</p>
            <p className="mt-0.5 font-mono text-2xl font-bold text-emerald-700 tabular-nums">
              {doneChecklistItems} / {totalChecklistItems}
            </p>
            <p className="text-[11px] text-slate-500">Adım tamamlandı</p>
          </div>
        </div>
      </section>

      {/* Section 01: Raw Data Schema */}
      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <div className="mb-4 border-b border-slate-200 pb-3">
          <h2 className="text-lg font-semibold text-slate-900">
            01. Ham Veri Seti Sütun Mimarisi (Sayfa: Ham_Veri · Tablo: tblSatislar)
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Excel’de aralığı seçip <span className="font-mono text-slate-700">Ctrl + T</span> ile tablo
            oluşturun. Yeni satırlar eklendikçe Tümünü Yenile (Alt + F5) komutuyla Pivot Tablolar otomatik güncellenir.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="py-2.5 px-3 font-semibold">Sütun Adı</th>
                <th className="py-2.5 px-3 font-semibold">Veri Tipi</th>
                <th className="py-2.5 px-3 font-semibold">Excel Biçimi</th>
                <th className="py-2.5 px-3 font-semibold">Örnek Değer</th>
                <th className="py-2.5 px-3 font-semibold">Doğrulama Kuralı</th>
                <th className="py-2.5 px-3 font-semibold">Analitik Amaç</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {RAW_SCHEMA_COLUMNS.map((col) => (
                <tr key={col.name} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-mono font-semibold text-emerald-800 whitespace-nowrap">
                    {col.name}
                  </td>
                  <td className="py-2.5 px-3 text-slate-700 whitespace-nowrap">{col.type}</td>
                  <td className="py-2.5 px-3 font-mono text-slate-600 whitespace-nowrap">
                    {col.excelFormat}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-slate-800 whitespace-nowrap">
                    {col.example}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600">{col.validationRule}</td>
                  <td className="py-2.5 px-3 text-slate-600">{col.purpose}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 02: Calculated Fields & Helper Columns */}
      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <div className="mb-4 flex flex-col gap-3 border-b border-slate-200 pb-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              02. Hesaplanmış Alanlar ve Yardımcı Sütun Formülleri
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Çarpım içeren satır metrikleri (Adet × Fiyat) tabloda, oran metrikleri (Kâr Marjı %) ise Pivot Hesaplanmış Alan olarak tanımlanır.
            </p>
          </div>
          <div className="flex items-center gap-1 rounded-md bg-slate-100 p-1 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setFormulaLang('TR')}
              className={`rounded px-3 py-1 text-xs font-medium whitespace-nowrap cursor-pointer ${
                formulaLang === 'TR' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Türkçe Excel
            </button>
            <button
              type="button"
              onClick={() => setFormulaLang('EN')}
              className={`rounded px-3 py-1 text-xs font-medium whitespace-nowrap cursor-pointer ${
                formulaLang === 'EN' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              İngilizce Excel
            </button>
          </div>
        </div>

        <div className="divide-y divide-slate-200">
          {CALCULATED_FIELDS.map((cf) => {
            const formula = formulaLang === 'TR' ? cf.formulaTR : cf.formulaEN;
            return (
              <div
                key={cf.id}
                className="flex flex-col gap-3 py-4 first:pt-1 last:pb-1 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono font-semibold text-slate-900">{cf.fieldName}</span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className="text-emerald-700 font-medium">{cf.layer}</span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className="font-mono text-slate-500">Biçim: {cf.numberFormat}</span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600">{cf.explanation}</p>
                </div>

                <div className="flex items-center gap-2 self-start lg:self-auto">
                  <code className="rounded border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs text-slate-800">
                    {formula}
                  </code>
                  <button
                    type="button"
                    onClick={() => copyFormula(cf.id, formula)}
                    className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedId === cf.id ? (
                      <Check className="h-3.5 w-3.5 text-emerald-700" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copiedId === cf.id ? 'Kopyalandı' : 'Kopyala'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 03: 4 Pivot Table Blueprints */}
      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <div className="mb-5 border-b border-slate-200 pb-3">
          <h2 className="text-lg font-semibold text-slate-900">
            03. 4 Farklı Pivot Tablo ve Pivot Grafik Kurgusu
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Her Pivot Tabloyu ayrı bir çalışma sayfasına yerleştirin (ör. PVT_Aylik_Trend), grafiklerini ise Dashboard sayfasına taşıyın.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {PIVOT_DESIGNS.map((pt) => (
            <div key={pt.id} className="border-t border-slate-200 pt-4">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900">{pt.title}</h3>
                <span className="font-mono text-[11px] text-slate-500 whitespace-nowrap">
                  Sayfa: {pt.sheetName}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600">{pt.objective}</p>

              <dl className="mt-3 space-y-2 text-xs">
                <div className="flex gap-2">
                  <dt className="w-24 shrink-0 font-semibold text-slate-700">Satırlar:</dt>
                  <dd className="text-slate-600">{pt.rows.join(' / ')}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="w-24 shrink-0 font-semibold text-slate-700">Sütunlar:</dt>
                  <dd className="text-slate-600">{pt.columns.join(', ')}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="w-24 shrink-0 font-semibold text-slate-700">Değerler:</dt>
                  <dd className="text-slate-600 space-y-0.5">
                    {pt.values.map((v, i) => (
                      <div key={i}>
                        <span className="font-mono text-slate-800">{v.field}</span> · {v.aggregation} ·{' '}
                        <span className="text-emerald-700">{v.showAs}</span>
                      </div>
                    ))}
                  </dd>
                </div>
                <div className="flex gap-2">
                  <dt className="w-24 shrink-0 font-semibold text-slate-700">Pivot Grafik:</dt>
                  <dd className="text-slate-600">{pt.chartType}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="w-24 shrink-0 font-semibold text-slate-700">Karar Sorusu:</dt>
                  <dd className="italic text-slate-700">&ldquo;{pt.businessQuestion}&rdquo;</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
      </section>

      {/* Section 04: Slicers, Timeline & Visual Dashboard Grid Blueprint */}
      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <div className="mb-5 border-b border-slate-200 pb-3">
          <h2 className="text-lg font-semibold text-slate-900">
            04. Slicer, Zaman Çizelgesi ve 16:9 Dashboard Yerleşim Planı (Sayfa: Dashboard)
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Tek ekranda kaydırma olmadan yönetici sunumuna uygun hücre koordinat haritası (B2:P36).
          </p>
        </div>

        {/* Visual Wireframe Grid */}
        <div className="mb-6 grid grid-cols-1 gap-3 rounded-md border border-slate-200 bg-slate-50 p-4 lg:grid-cols-12">
          <div className="rounded border border-slate-300 bg-white p-3 lg:col-span-3 flex flex-col justify-between">
            <div>
              <p className="font-mono text-[11px] font-semibold text-emerald-700">B4:C36 · Sol Panel</p>
              <p className="mt-1 text-xs font-semibold text-slate-900">5 Adet Dilimleyici (Slicers)</p>
              <ul className="mt-2 space-y-1 text-[11px] text-slate-600">
                <li>1. Sehir_Bolge (2 Sütun)</li>
                <li>2. Kategori</li>
                <li>3. Kanal</li>
                <li>4. Temsilci</li>
                <li>5. Durum (Pivot 1-3 bağlı)</li>
              </ul>
            </div>
            <p className="mt-3 text-[11px] text-slate-500">
              Sağ Tık &gt; Rapor Bağlantıları ile çoklu Pivot senkronizasyonu
            </p>
          </div>

          <div className="space-y-3 lg:col-span-9">
            <div className="rounded border border-slate-300 bg-white p-3">
              <p className="font-mono text-[11px] font-semibold text-emerald-700">
                D4:P7 · Üst Zaman Şeridi
              </p>
              <p className="text-xs font-medium text-slate-800">
                Zaman Çizelgesi (Timeline) — Tarih Alanı (Aylar & Çeyrekler seçicili, tüm 4 Pivota bağlı)
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {['Net Ciro (ÖZETVERİAL)', 'Net Kâr & Marj %', 'Toplam Adet', 'İptal/İade Riski %'].map(
                (label, idx) => (
                  <div key={label} className="rounded border border-slate-300 bg-white p-2.5">
                    <p className="font-mono text-[10px] text-slate-500">KPI #{idx + 1} · D8:P11</p>
                    <p className="mt-0.5 text-xs font-semibold text-slate-900">{label}</p>
                  </div>
                )
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded border border-slate-300 bg-white p-3">
                <p className="font-mono text-[11px] text-slate-500">D12:I23 · Grafik 1</p>
                <p className="text-xs font-semibold text-slate-900">Aylık Ciro & Kâr Marjı Combo</p>
              </div>
              <div className="rounded border border-slate-300 bg-white p-3">
                <p className="font-mono text-[11px] text-slate-500">J12:P23 · Grafik 2</p>
                <p className="text-xs font-semibold text-slate-900">Kategori Payı Yatay Çubuk</p>
              </div>
              <div className="rounded border border-slate-300 bg-white p-3">
                <p className="font-mono text-[11px] text-slate-500">D24:I36 · Grafik 3</p>
                <p className="text-xs font-semibold text-slate-900">Bölge × Kanal %100 Yığılmış</p>
              </div>
              <div className="rounded border border-slate-300 bg-white p-3">
                <p className="font-mono text-[11px] text-slate-500">J24:P36 · Grafik 4</p>
                <p className="text-xs font-semibold text-slate-900">İptal & İade Risk Dağılımı</p>
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="py-2 px-3 font-semibold">Bölge</th>
                <th className="py-2 px-3 font-semibold">Hücre Aralığı</th>
                <th className="py-2 px-3 font-semibold">Bileşen</th>
                <th className="py-2 px-3 font-semibold">İçerik & Tasarım Notu</th>
                <th className="py-2 px-3 font-semibold">Bağlantılar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {DASHBOARD_ZONES.map((z) => (
                <tr key={z.zone}>
                  <td className="py-2 px-3 font-medium text-slate-900 whitespace-nowrap">{z.zone}</td>
                  <td className="py-2 px-3 font-mono text-emerald-800 whitespace-nowrap">{z.range}</td>
                  <td className="py-2 px-3 font-medium text-slate-800">{z.title}</td>
                  <td className="py-2 px-3 text-slate-600">{z.content}</td>
                  <td className="py-2 px-3 text-slate-600">{z.connections}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 05: Step-by-step Execution Checklist */}
      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <div className="mb-5 border-b border-slate-200 pb-3">
          <h2 className="text-lg font-semibold text-slate-900">
            05. Adım Adım Uygulama Takvimi ve Kontrol Listesi
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Tamamladığınız adımları işaretleyerek ilerlemenizi takip edebilirsiniz (otomatik kaydedilir).
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {ROADMAP_STEPS.map((step) => (
            <div key={step.step} className="border-t border-slate-200 pt-4">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-semibold text-emerald-700">
                  Adım {step.step} · {step.phase}
                </span>
                <span className="font-mono text-xs text-slate-500">Tahmini: {step.duration}</span>
              </div>
              <h3 className="mt-1 text-sm font-semibold text-slate-900">{step.title}</h3>

              <ul className="mt-3 space-y-2">
                {step.tasks.map((task, idx) => {
                  const key = `s${step.step}-t${idx}`;
                  const checked = !!completedTasks[key];
                  return (
                    <li key={key}>
                      <button
                        type="button"
                        onClick={() => toggleTask(key)}
                        className="flex w-full items-start gap-2.5 text-left text-xs cursor-pointer group"
                      >
                        {checked ? (
                          <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                        ) : (
                          <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 group-hover:text-slate-600" />
                        )}
                        <span className={checked ? 'line-through text-slate-400' : 'text-slate-700'}>
                          {task}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              <p className="mt-3 text-[11px] text-slate-500">
                <span className="font-semibold text-slate-700">Çıktı:</span> {step.deliverable}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
