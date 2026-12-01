export type TransactionStatus = 'Tamamlandı' | 'İptal' | 'İade';

export interface SalesRecord {
  id: string;
  Tarih: string; // YYYY-MM-DD
  AyKey: string; // YYYY-MM
  AyLabel: string; // Oca 2026
  Ceyrek: 'Q1' | 'Q2' | 'Q3' | 'Q4';
  Sehir_Bolge: string;
  Kategori: string;
  Urun: string;
  Kanal: string;
  Temsilci: string;
  Adet: number;
  Birim_Fiyat: number;
  Birim_Maliyet: number;
  Indirim_Orani: number; // 0.00 - 0.25
  Durum: TransactionStatus;
  // Computed metrics (matching Excel Calculated Fields / Helper Columns)
  Brut_Tutar: number;
  Indirim_Tutari: number;
  Net_Ciro: number; // Brut - Indirim (for completed sales; gross potential if cancelled/returned)
  Gerceklesen_Net_Ciro: number; // 0 if İptal/İade, else Net_Ciro
  Toplam_Maliyet: number; // 0 if İptal/İade, else Adet * Birim_Maliyet
  Net_Kar: number; // Gerceklesen_Net_Ciro - Toplam_Maliyet
}

export const MONTHS_TR: { key: string; label: string; short: string; quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4' }[] = [
  { key: '2026-01', label: 'Ocak 2026', short: 'Oca', quarter: 'Q1' },
  { key: '2026-02', label: 'Şubat 2026', short: 'Şub', quarter: 'Q1' },
  { key: '2026-03', label: 'Mart 2026', short: 'Mar', quarter: 'Q1' },
  { key: '2026-04', label: 'Nisan 2026', short: 'Nis', quarter: 'Q2' },
  { key: '2026-05', label: 'Mayıs 2026', short: 'May', quarter: 'Q2' },
  { key: '2026-06', label: 'Haziran 2026', short: 'Haz', quarter: 'Q2' },
  { key: '2026-07', label: 'Temmuz 2026', short: 'Tem', quarter: 'Q3' },
  { key: '2026-08', label: 'Ağustos 2026', short: 'Ağu', quarter: 'Q3' },
  { key: '2026-09', label: 'Eylül 2026', short: 'Eyl', quarter: 'Q3' },
  { key: '2026-10', label: 'Ekim 2026', short: 'Eki', quarter: 'Q4' },
  { key: '2026-11', label: 'Kasım 2026', short: 'Kas', quarter: 'Q4' },
  { key: '2026-12', label: 'Aralık 2026', short: 'Ara', quarter: 'Q4' },
];

export const REGIONS = [
  'İstanbul (Marmara)',
  'Ankara (İç Anadolu)',
  'İzmir (Ege)',
  'Bursa (Marmara)',
  'Antalya (Akdeniz)',
  'Gaziantep (Güneydoğu)',
] as const;

export const CHANNELS = ['B2B Kurumsal', 'E-Ticaret', 'Bayi Ağı', 'Pazaryeri'] as const;

export const REPS = ['Enes Öztürk', 'Selin Kaya', 'Mert Demir', 'Ayşe Yılmaz', 'Burak Arslan'] as const;

export const STATUSES: TransactionStatus[] = ['Tamamlandı', 'İptal', 'İade'];

interface ProductSpec {
  kategori: string;
  urun: string;
  fiyat: number;
  maliyet: number;
}

const PRODUCT_CATALOG: ProductSpec[] = [
  { kategori: 'Elektronik', urun: 'ProBook 15 İş İstasyonu', fiyat: 38500, maliyet: 29800 },
  { kategori: 'Elektronik', urun: 'UltraView 27" 4K Monitör', fiyat: 14200, maliyet: 10400 },
  { kategori: 'Elektronik', urun: 'ThinkDock Thunderbolt 4', fiyat: 7400, maliyet: 5100 },
  { kategori: 'Ofis & Ergonomi', urun: 'ErgoMesh Yönetici Koltuğu', fiyat: 11800, maliyet: 7200 },
  { kategori: 'Ofis & Ergonomi', urun: 'Motorlu Çalışma Masası 160cm', fiyat: 16500, maliyet: 10500 },
  { kategori: 'Ofis & Ergonomi', urun: 'Çift Monitör Kolu Pro', fiyat: 3900, maliyet: 2150 },
  { kategori: 'Ağ & Güvenlik', urun: 'Kurumsal Wi-Fi 6E Erişim Noktası', fiyat: 8600, maliyet: 5600 },
  { kategori: 'Ağ & Güvenlik', urun: '24-Port PoE+ Yönetilebilir Switch', fiyat: 19400, maliyet: 13200 },
  { kategori: 'Ağ & Güvenlik', urun: 'UTM Güvenlik Duvarı Lisanslı', fiyat: 26800, maliyet: 16900 },
  { kategori: 'Yazılım & Lisans', urun: 'Bulut ERP Yıllık Kullanıcı Paketi', fiyat: 12500, maliyet: 3400 },
  { kategori: 'Yazılım & Lisans', urun: 'BI & Raporlama Stüdyo Lisansı', fiyat: 9200, maliyet: 2400 },
  { kategori: 'Yazılım & Lisans', urun: 'Uç Nokta Güvenlik Paketi (10 PC)', fiyat: 6800, maliyet: 2100 },
  { kategori: 'Aksesuar', urun: 'Mekanik Kablosuz Klavye Seti', fiyat: 3200, maliyet: 1750 },
  { kategori: 'Aksesuar', urun: 'ANC Konferans Kulaklığı', fiyat: 4600, maliyet: 2450 },
  { kategori: 'Aksesuar', urun: 'USB-C GaN 100W Şarj Adaptörü', fiyat: 1850, maliyet: 920 },
];

export const CATEGORIES = [
  'Elektronik',
  'Ofis & Ergonomi',
  'Ağ & Güvenlik',
  'Yazılım & Lisans',
  'Aksesuar',
] as const;

// Deterministic PRNG (Mulberry32) so metrics are consistent on every load
function createRng(seed: number) {
  let t = seed;
  return function () {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function generateSalesDataset(): SalesRecord[] {
  const rand = createRng(20260419);
  const records: SalesRecord[] = [];

  // Weights for realistic seasonality across 12 months (stronger Q4 & March/June quarter ends)
  const monthCounts = [12, 11, 16, 13, 14, 17, 13, 12, 16, 17, 20, 19]; // total = 180

  const regionWeights = [0.34, 0.20, 0.16, 0.12, 0.10, 0.08];
  const channelWeights = [0.36, 0.28, 0.20, 0.16];
  const repWeights = [0.24, 0.21, 0.19, 0.19, 0.17];

  function pickWeighted<T>(items: readonly T[], weights: number[]): T {
    const r = rand();
    let acc = 0;
    for (let i = 0; i < items.length; i++) {
      acc += weights[i];
      if (r <= acc) return items[i];
    }
    return items[items.length - 1];
  }

  let seq = 1001;

  for (let mIdx = 0; mIdx < MONTHS_TR.length; mIdx++) {
    const monthMeta = MONTHS_TR[mIdx];
    const count = monthCounts[mIdx];

    for (let i = 0; i < count; i++) {
      const day = Math.min(28, Math.max(1, Math.floor(rand() * 28) + 1));
      const dayStr = String(day).padStart(2, '0');
      const Tarih = `${monthMeta.key}-${dayStr}`;

      const Sehir_Bolge = pickWeighted(REGIONS, regionWeights);
      const Kanal = pickWeighted(CHANNELS, channelWeights);
      const Temsilci = pickWeighted(REPS, repWeights);

      const product = PRODUCT_CATALOG[Math.floor(rand() * PRODUCT_CATALOG.length)];

      // Quantity depends on channel
      let Adet = 1;
      if (Kanal === 'B2B Kurumsal') {
        Adet = Math.floor(rand() * 14) + 3; // 3 - 16
      } else if (Kanal === 'Bayi Ağı') {
        Adet = Math.floor(rand() * 18) + 4; // 4 - 21
      } else if (Kanal === 'E-Ticaret') {
        Adet = Math.floor(rand() * 4) + 1; // 1 - 4
      } else {
        Adet = Math.floor(rand() * 3) + 1; // 1 - 3
      }

      // Discount depends on channel and volume
      const discountOptions =
        Kanal === 'B2B Kurumsal'
          ? [0.05, 0.1, 0.12, 0.15, 0.18]
          : Kanal === 'Bayi Ağı'
            ? [0.1, 0.15, 0.2]
            : Kanal === 'E-Ticaret'
              ? [0, 0.05, 0.08, 0.1]
              : [0, 0, 0.05, 0.1];
      const Indirim_Orani = discountOptions[Math.floor(rand() * discountOptions.length)];

      // Realistic operational status distribution (Pazaryeri/Aksesuar/Elektronik slightly higher return/cancel)
      const statusRoll = rand();
      let cancelThreshold = 0.08;
      let returnThreshold = 0.06;
      if (Kanal === 'Pazaryeri') {
        cancelThreshold = 0.11;
        returnThreshold = 0.13;
      } else if (Kanal === 'E-Ticaret') {
        cancelThreshold = 0.07;
        returnThreshold = 0.09;
      } else if (Kanal === 'B2B Kurumsal') {
        cancelThreshold = 0.08;
        returnThreshold = 0.03;
      }
      if (product.kategori === 'Yazılım & Lisans') {
        returnThreshold = 0.02;
      }

      let Durum: TransactionStatus = 'Tamamlandı';
      if (statusRoll < cancelThreshold) {
        Durum = 'İptal';
      } else if (statusRoll < cancelThreshold + returnThreshold) {
        Durum = 'İade';
      }

      const Brut_Tutar = Adet * product.fiyat;
      const Indirim_Tutari = Math.round(Brut_Tutar * Indirim_Orani);
      const Net_Ciro = Brut_Tutar - Indirim_Tutari;
      const isCompleted = Durum === 'Tamamlandı';
      const Gerceklesen_Net_Ciro = isCompleted ? Net_Ciro : 0;
      const Toplam_Maliyet = isCompleted ? Adet * product.maliyet : 0;
      const Net_Kar = Gerceklesen_Net_Ciro - Toplam_Maliyet;

      records.push({
        id: `TRX-${seq++}`,
        Tarih,
        AyKey: monthMeta.key,
        AyLabel: `${monthMeta.short} 2026`,
        Ceyrek: monthMeta.quarter,
        Sehir_Bolge,
        Kategori: product.kategori,
        Urun: product.urun,
        Kanal,
        Temsilci,
        Adet,
        Birim_Fiyat: product.fiyat,
        Birim_Maliyet: product.maliyet,
        Indirim_Orani,
        Durum,
        Brut_Tutar,
        Indirim_Tutari,
        Net_Ciro,
        Gerceklesen_Net_Ciro,
        Toplam_Maliyet,
        Net_Kar,
      });
    }
  }

  return records.sort((a, b) => a.Tarih.localeCompare(b.Tarih));
}

export const SALES_DATASET: SalesRecord[] = generateSalesDataset();

export function formatTRY(value: number): string {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('tr-TR', {
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatPercent(ratio: number, decimals = 1): string {
  return `%${(ratio * 100).toFixed(decimals).replace('.', ',')}`;
}

export function formatDateTR(isoDate: string): string {
  const [y, m, d] = isoDate.split('-');
  return `${d}.${m}.${y}`;
}

export function exportSalesToCsv(records: SalesRecord[]): string {
  const headers = [
    'Tarih',
    'Sehir_Bolge',
    'Kategori',
    'Urun',
    'Kanal',
    'Temsilci',
    'Adet',
    'Birim_Fiyat',
    'Birim_Maliyet',
    'Indirim_Orani',
    'Durum',
  ];

  const rows = records.map((r) => [
    r.Tarih,
    r.Sehir_Bolge,
    r.Kategori,
    r.Urun,
    r.Kanal,
    r.Temsilci,
    String(r.Adet),
    String(r.Birim_Fiyat),
    String(r.Birim_Maliyet),
    r.Indirim_Orani.toFixed(2).replace('.', ','),
    r.Durum,
  ]);

  // UTF-8 BOM + semicolon separator for seamless Turkish Microsoft Excel import
  const csvContent = [headers.join(';'), ...rows.map((row) => row.join(';'))].join('\r\n');
  return `\uFEFF${csvContent}`;
}

export function exportSampleToTsv(records: SalesRecord[]): string {
  const headers = [
    'Tarih',
    'Sehir_Bolge',
    'Kategori',
    'Urun',
    'Kanal',
    'Temsilci',
    'Adet',
    'Birim_Fiyat',
    'Birim_Maliyet',
    'Indirim_Orani',
    'Durum',
  ];

  const rows = records.slice(0, 15).map((r) => [
    formatDateTR(r.Tarih),
    r.Sehir_Bolge,
    r.Kategori,
    r.Urun,
    r.Kanal,
    r.Temsilci,
    String(r.Adet),
    String(r.Birim_Fiyat),
    String(r.Birim_Maliyet),
    `${Math.round(r.Indirim_Orani * 100)}%`,
    r.Durum,
  ]);

  return [headers.join('\t'), ...rows.map((row) => row.join('\t'))].join('\n');
}
