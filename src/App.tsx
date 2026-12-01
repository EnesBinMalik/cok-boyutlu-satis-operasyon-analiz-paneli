/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Download } from 'lucide-react';
import { SALES_DATASET, SalesRecord, exportSalesToCsv } from './data/salesData';
import { DashboardView } from './components/DashboardView';
import { PivotBuilderView } from './components/PivotBuilderView';
import { ParetoAbcView } from './components/ParetoAbcView';
import { ScenarioSimulatorView } from './components/ScenarioSimulatorView';
import { RepQuotaView } from './components/RepQuotaView';
import { RawDataView } from './components/RawDataView';
import { AssignmentPlanView } from './components/AssignmentPlanView';

type ActiveSection =
  | 'panel'
  | 'builder'
  | 'pareto'
  | 'simulator'
  | 'quota'
  | 'raw'
  | 'plan';

const NAV_ITEMS: { id: ActiveSection; label: string }[] = [
  { id: 'panel', label: 'Analiz Paneli' },
  { id: 'builder', label: 'Pivot Kurucu' },
  { id: 'pareto', label: 'Pareto ABC' },
  { id: 'simulator', label: 'Simülatör' },
  { id: 'quota', label: 'Temsilci Kota' },
  { id: 'raw', label: 'Ham Veri' },
  { id: 'plan', label: 'Ödev Planı' },
];

export default function App() {
  const [activeSection, setActiveSection] = useState<ActiveSection>('panel');
  const [records, setRecords] = useState<SalesRecord[]>(SALES_DATASET);

  const handleAddRecord = (record: SalesRecord) => {
    setRecords((prev) => [record, ...prev]);
  };

  const handleDeleteRecord = (id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
  };

  const handleResetRecords = () => {
    setRecords(SALES_DATASET);
  };

  const handleQuickCsvDownload = () => {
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

  const hasCustomRecords = records.length !== SALES_DATASET.length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Three-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-6 px-4 py-3.5 sm:px-6">
          {/* Zone 1: Single-line Brand Title */}
          <a
            href="#panel"
            onClick={(e) => {
              e.preventDefault();
              setActiveSection('panel');
            }}
            className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Satış Analiz Stüdyosu
          </a>

          {/* Zone 2: Single-Line Navigation Links */}
          <nav className="hidden lg:flex items-center gap-5" aria-label="Ana gezinme">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`border-b-2 py-1 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'border-emerald-700 text-slate-900'
                      : 'border-transparent text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleQuickCsvDownload}
              className="inline-flex items-center gap-1.5 rounded-md bg-emerald-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Excel CSV İndir
            </button>
          </div>
        </div>

        {/* Tablet & Mobile Nav Strip */}
        <nav
          className="flex lg:hidden items-center gap-4 overflow-x-auto border-t border-slate-100 px-4 py-2"
          aria-label="Mobil gezinme"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                className={`border-b-2 py-1 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'border-emerald-700 text-slate-900'
                    : 'border-transparent text-slate-500'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {activeSection === 'panel' && <DashboardView records={records} />}
        {activeSection === 'builder' && <PivotBuilderView records={records} />}
        {activeSection === 'pareto' && <ParetoAbcView records={records} />}
        {activeSection === 'simulator' && <ScenarioSimulatorView records={records} />}
        {activeSection === 'quota' && <RepQuotaView records={records} />}
        {activeSection === 'raw' && (
          <RawDataView
            records={records}
            onAddRecord={handleAddRecord}
            onDeleteRecord={handleDeleteRecord}
            onResetRecords={handleResetRecords}
            hasCustomRecords={hasCustomRecords}
          />
        )}
        {activeSection === 'plan' && <AssignmentPlanView />}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-slate-200 bg-white py-4">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:px-6">
          <span>
            Enes Öztürk · Çok Boyutlu Operasyon ve Satış Performansı Analiz Paneli (Excel PivotTable)
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveSection('pareto')}
              className="hover:text-slate-800 whitespace-nowrap cursor-pointer"
            >
              Pareto ABC
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('simulator')}
              className="hover:text-slate-800 whitespace-nowrap cursor-pointer"
            >
              Senaryo Simülatörü
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('quota')}
              className="hover:text-slate-800 whitespace-nowrap cursor-pointer"
            >
              Temsilci Kota
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('plan')}
              className="hover:text-slate-800 whitespace-nowrap cursor-pointer"
            >
              Excel Ödev Planı
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
