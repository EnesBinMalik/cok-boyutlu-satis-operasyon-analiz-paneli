export interface SchemaColumn {
  name: string;
  type: string;
  excelFormat: string;
  validationRule: string;
  example: string;
  purpose: string;
}

export interface CalculatedFieldSpec {
  id: string;
  fieldName: string;
  formulaTR: string;
  formulaEN: string;
  numberFormat: string;
  layer: 'Pivot Hesaplanmış Alan' | 'Excel Tablo Yardımcı Sütun';
  explanation: string;
}

export interface PivotDesignSpec {
  id: string;
  title: string;
  sheetName: string;
  objective: string;
  rows: string[];
  columns: string[];
  values: { field: string; aggregation: string; showAs: string }[];
  filters: string[];
  chartType: string;
  businessQuestion: string;
}

export interface DashboardZone {
  zone: string;
  range: string;
  title: string;
  content: string;
  connections: string;
}

export interface RoadmapStep {
  step: number;
  phase: string;
  title: string;
  duration: string;
  tasks: string[];
  deliverable: string;
}

export const RAW_SCHEMA_COLUMNS: SchemaColumn[] = [
  {
    name: 'Tarih',
    type: 'Tarih (Date)',
    excelFormat: 'gg.aa.yyyy',
    validationRule: '01.01.2026 - 31.12.2026 arası geçerli tarih',
    example: '14.03.2026',
    purpose: 'Zaman Çizelgesi (Timeline) ve Ay/Çeyrek gruplamaları için temel tarih anahtarı.',
  },
  {
    name: 'Sehir_Bolge',
    type: 'Metin (Text)',
    excelFormat: 'Genel',
    validationRule: 'Liste doğrulaması (İstanbul, Ankara, İzmir, Bursa, Antalya, Gaziantep)',
    example: 'İstanbul (Marmara)',
    purpose: 'Bölgesel penetrasyon ve şehir karşılaştırma kırılımı.',
  },
  {
    name: 'Kategori',
    type: 'Metin (Text)',
    excelFormat: 'Genel',
    validationRule: '5 ana ürün kategorisi listesi',
    example: 'Yazılım & Lisans',
    purpose: 'Üst seviye ürün grubu kârlılık ve hacim analizi.',
  },
  {
    name: 'Urun',
    type: 'Metin (Text)',
    excelFormat: 'Genel',
    validationRule: 'Kategoriye bağlı SKU adı (boş bırakılamaz)',
    example: 'Bulut ERP Yıllık Kullanıcı Paketi',
    purpose: 'Kategori altında detaya inme (Drill-down) ve Pareto 80/20 analizi.',
  },
  {
    name: 'Kanal',
    type: 'Metin (Text)',
    excelFormat: 'Genel',
    validationRule: 'B2B Kurumsal, E-Ticaret, Bayi Ağı, Pazaryeri',
    example: 'B2B Kurumsal',
    purpose: 'Satış kanalı verimliliği ve çapraz matris sütun kırılımı.',
  },
  {
    name: 'Temsilci',
    type: 'Metin (Text)',
    excelFormat: 'Genel',
    validationRule: 'Aktif satış temsilcisi listesi',
    example: 'Enes Öztürk',
    purpose: 'Temsilci bazlı kota takibi, indirim disiplini ve iptal riski ölçümü.',
  },
  {
    name: 'Adet',
    type: 'Tam Sayı (Integer)',
    excelFormat: '#.##0',
    validationRule: 'Tam sayı >= 1',
    example: '8',
    purpose: 'Fiziksel satış hacmi ve ortalama sipariş büyüklüğü (AOV) hesabı.',
  },
  {
    name: 'Birim_Fiyat',
    type: 'Para Birimi (Currency)',
    excelFormat: '#.##0 ₺',
    validationRule: 'Ondalık > 0',
    example: '12.500 ₺',
    purpose: 'Brüt satış tutarı hesaplamasında temel birim gelir.',
  },
  {
    name: 'Birim_Maliyet',
    type: 'Para Birimi (Currency)',
    excelFormat: '#.##0 ₺',
    validationRule: 'Ondalık >= 0 ve < Birim_Fiyat',
    example: '3.400 ₺',
    purpose: 'Brüt/Net kâr marjı hesaplanması için birim maliyet tabanı.',
  },
  {
    name: 'Indirim_Orani',
    type: 'Yüzde (Percentage)',
    excelFormat: '%0,0',
    validationRule: '0% ile 30% arası ondalık',
    example: '%10,0',
    purpose: 'İndirim erozyonu ve kampanya hassasiyeti ölçümü.',
  },
  {
    name: 'Durum',
    type: 'Metin (Text)',
    excelFormat: 'Genel',
    validationRule: 'Tamamlandı, İptal, İade',
    example: 'Tamamlandı',
    purpose: 'Operasyonel kalite, net gerçekleşen ciro ve kayıp analizi.',
  },
];

export const CALCULATED_FIELDS: CalculatedFieldSpec[] = [
  {
    id: 'cf-1',
    fieldName: 'Brut_Tutar',
    formulaTR: '=[@Adet]*[@Birim_Fiyat]',
    formulaEN: '=[@Adet]*[@Birim_Fiyat]',
    numberFormat: '#.##0 ₺',
    layer: 'Excel Tablo Yardımcı Sütun',
    explanation:
      'İndirim öncesi sipariş büyüklüğü. Not: Adet × Fiyat çarpımı satır bazında yapılmalıdır; Pivot içinde Toplam(Adet)*Toplam(Fiyat) hatalı sonuç üretir.',
  },
  {
    id: 'cf-2',
    fieldName: 'Indirim_Tutari',
    formulaTR: '=[@Brut_Tutar]*[@Indirim_Orani]',
    formulaEN: '=[@Brut_Tutar]*[@Indirim_Orani]',
    numberFormat: '#.##0 ₺',
    layer: 'Excel Tablo Yardımcı Sütun',
    explanation: 'Satır bazında verilen TL cinsinden toplam iskonto tutarı.',
  },
  {
    id: 'cf-3',
    fieldName: 'Gerceklesen_Net_Ciro',
    formulaTR: '=EĞER([@Durum]="Tamamlandı";[@Brut_Tutar]-[@Indirim_Tutari];0)',
    formulaEN: '=IF([@Durum]="Tamamlandı",[@Brut_Tutar]-[@Indirim_Tutari],0)',
    numberFormat: '#.##0 ₺',
    layer: 'Excel Tablo Yardımcı Sütun',
    explanation:
      'İptal ve iadeleri sıfırlayarak muhasebeleşmiş gerçek net ciroyu döndürür.',
  },
  {
    id: 'cf-4',
    fieldName: 'Net_Kar',
    formulaTR: '=EĞER([@Durum]="Tamamlandı";[@Gerceklesen_Net_Ciro]-([@Adet]*[@Birim_Maliyet]);0)',
    formulaEN: '=IF([@Durum]="Tamamlandı",[@Gerceklesen_Net_Ciro]-([@Adet]*[@Birim_Maliyet]),0)',
    numberFormat: '#.##0 ₺',
    layer: 'Excel Tablo Yardımcı Sütun',
    explanation: 'Gerçekleşen net cirodan satılan malın maliyetinin düşülmesiyle elde edilen katkı kârı.',
  },
  {
    id: 'cf-5',
    fieldName: 'Etkin_Indirim_Orani (Pivot Alanı)',
    formulaTR: '=Indirim_Tutari / Brut_Tutar',
    formulaEN: '=Indirim_Tutari / Brut_Tutar',
    numberFormat: '%0,0',
    layer: 'Pivot Hesaplanmış Alan',
    explanation:
      'PivotTable > Çözümle > Alanlar, Öğeler ve Kümeler > Hesaplanmış Alan üzerinden eklenir. Ağırlıklı ortalama iskontoyu verir.',
  },
  {
    id: 'cf-6',
    fieldName: 'Kar_Marji_Yuzde (Pivot Alanı)',
    formulaTR: '=Net_Kar / Gerceklesen_Net_Ciro',
    formulaEN: '=Net_Kar / Gerceklesen_Net_Ciro',
    numberFormat: '%0,0',
    layer: 'Pivot Hesaplanmış Alan',
    explanation:
      'Her kategori, bölge veya ay kırılımında toplam kârın toplam net ciroya oranını dinamik olarak hesaplar.',
  },
  {
    id: 'cf-7',
    fieldName: 'Siparis_Basi_Ciro (Pivot Alanı)',
    formulaTR: '=Gerceklesen_Net_Ciro / Adet',
    formulaEN: '=Gerceklesen_Net_Ciro / Adet',
    numberFormat: '#.##0 ₺',
    layer: 'Pivot Hesaplanmış Alan',
    explanation: 'Birim ürün başına elde edilen ortalama net satış fiyatını gösterir.',
  },
];

export const PIVOT_DESIGNS: PivotDesignSpec[] = [
  {
    id: 'pt-1',
    title: 'Pivot 1: Aylık Ciro, Kârlılık ve Büyüme Trendi',
    sheetName: 'PVT_Aylik_Trend',
    objective:
      'Dönemsel satış ivmesini, mevsimsellik piklerini ve önceki aya göre büyüme oranını izlemek.',
    rows: ['Tarih (Aylar & Çeyrekler olarak gruplanmış)'],
    columns: ['Değerler (Values)'],
    values: [
      { field: 'Brut_Tutar', aggregation: 'Toplam (SUM)', showAs: 'Normal (#.##0 ₺)' },
      { field: 'Gerceklesen_Net_Ciro', aggregation: 'Toplam (SUM)', showAs: 'Normal (#.##0 ₺)' },
      { field: 'Net_Kar', aggregation: 'Toplam (SUM)', showAs: 'Normal (#.##0 ₺)' },
      {
        field: 'Gerceklesen_Net_Ciro (2. Kopya)',
        aggregation: 'Toplam (SUM)',
        showAs: 'Öncekinden Fark % (Ay)',
      },
    ],
    filters: ['Zaman Çizelgesi + Tüm Dilimleyiciler bağlı'],
    chartType: 'Birleşik Grafik (Kümelenmiş Sütun: Net Ciro + İkincil Eksen Çizgi: Kâr Marjı %)',
    businessQuestion: 'Hangi aylarda ciro artarken indirim erozyonu nedeniyle kâr marjı düştü?',
  },
  {
    id: 'pt-2',
    title: 'Pivot 2: Kategori ve Ürün Bazlı Kârlılık & Pay Matrisi',
    sheetName: 'PVT_Kategori_Urun',
    objective:
      'Ciro lokomotifi kategoriler ile yüksek marjlı yıldız ürünleri ayrıştırmak (Pareto yaklaşımı).',
    rows: ['Kategori (Üst Satır)', 'Urun (Alt Satır - Daraltılabilir)'],
    columns: ['Değerler (Values)'],
    values: [
      { field: 'Adet', aggregation: 'Toplam (SUM)', showAs: 'Normal (#.##0)' },
      { field: 'Gerceklesen_Net_Ciro', aggregation: 'Toplam (SUM)', showAs: 'Normal (#.##0 ₺)' },
      {
        field: 'Gerceklesen_Net_Ciro (2. Kopya)',
        aggregation: 'Toplam (SUM)',
        showAs: 'Genel Toplam % (% of Grand Total)',
      },
      { field: 'Kar_Marji_Yuzde', aggregation: 'Hesaplanmış Alan', showAs: '%0,0' },
    ],
    filters: ['Durum = Tamamlandı (veya Dilimleyici ile dinamik)'],
    chartType: 'Yatay Çubuk Grafik (Büyükten küçüğe sıralı Net Ciro & Pay)',
    businessQuestion: 'Toplam cironun %80’ini hangi kategoriler ve ürünler taşıyor?',
  },
  {
    id: 'pt-3',
    title: 'Pivot 3: Bölge × Satış Kanalı Çapraz Performans Tablosu',
    sheetName: 'PVT_Bolge_Kanal',
    objective:
      'Her şehir/bölgenin hangi satış kanalında (B2B, E-Ticaret, Bayi, Pazaryeri) güçlü olduğunu görmek.',
    rows: ['Sehir_Bolge'],
    columns: ['Kanal'],
    values: [
      {
        field: 'Gerceklesen_Net_Ciro',
        aggregation: 'Toplam (SUM)',
        showAs: 'Satır Toplamı % veya Normal Tutar',
      },
    ],
    filters: ['Kategori, Temsilci Dilimleyicileri bağlı'],
    chartType: 'Yığılmış Sütun veya Kümelenmiş Sütun Grafik (%100 Pay Görünümü)',
    businessQuestion: 'Ankara ve İzmir gibi bölgelerde B2B Kurumsal kanal payı neden farklılaşıyor?',
  },
  {
    id: 'pt-4',
    title: 'Pivot 4: Operasyonel Risk — İptal ve İade Oranı Analizi',
    sheetName: 'PVT_Iptal_Iade',
    objective:
      'İptal ve iade kaynaklı potansiyel ciro kaybını kanal, kategori ve temsilci bazında tespit etmek.',
    rows: ['Kanal (veya Kategori / Temsilci)'],
    columns: ['Durum (Tamamlandı | İptal | İade)'],
    values: [
      { field: 'Urun', aggregation: 'Say (COUNT)', showAs: 'Satır Toplamı % (İşlem Oranı)' },
      { field: 'Brut_Tutar', aggregation: 'Toplam (SUM)', showAs: 'Normal (Kayıp Potansiyel)' },
    ],
    filters: ['Zaman Çizelgesi bağlı (Durum dilimleyicisi hariç tutulabilir)'],
    chartType: '%100 Yığılmış Yatay Çubuk Grafik (Koşullu Biçimlendirme Veri Çubuğu ile)',
    businessQuestion: 'Hangi satış kanalında iade oranı eşik değerin (%10) üzerine çıkıyor?',
  },
];

export const DASHBOARD_ZONES: DashboardZone[] = [
  {
    zone: 'Üst Şerit (D2:P3)',
    range: 'D2:P3',
    title: 'Başlık & Dinamik Filtre Özeti',
    content: 'Dashboard başlığı, son veri güncelleme tarihi (=MAK(tblSatislar[Tarih])) ve aktif dilimleyici özeti.',
    connections: 'Veri Modeli / tblSatislar tarih formülü',
  },
  {
    zone: 'Sol Kontrol Paneli (B4:C36)',
    range: 'B4:C36',
    title: 'Dilimleyici (Slicer) Kontrol Kulesi',
    content: 'Sehir_Bolge, Kategori, Kanal, Temsilci ve Durum için 5 adet özelleştirilmiş Slicer (2 sütunlu kompakt görünüm).',
    connections: 'Pivot 1, Pivot 2, Pivot 3 (Durum hariç Pivot 4’e de bağlı)',
  },
  {
    zone: 'Zaman Çizelgesi (D4:P7)',
    range: 'D4:P7',
    title: 'Etkileşimli Zaman Çizelgesi (Timeline)',
    content: 'Tarih alanına bağlı yatay Timeline bileşeni (Aylar / Çeyrekler görünüm seçicili).',
    connections: 'Tüm 4 Pivot Tabloya bağlı (Rapor Bağlantıları)',
  },
  {
    zone: 'KPI Özet Kartları (D8:P11)',
    range: 'D8:P11',
    title: '4 Ana Performans Göstergesi',
    content: 'Net Ciro, Net Kâr & Marj %, Toplam Satış Adedi, İptal/İade Risk Oranı (=ÖZETVERİAL / GETPIVOTDATA ile bağlı).',
    connections: 'PVT_Aylik_Trend ve PVT_Iptal_Iade özet hücreleri',
  },
  {
    zone: 'Grafik Alanı 2×2 (D12:P36)',
    range: 'D12:P36',
    title: '4 Pivot Grafik Karar Destek Izgarası',
    content: 'Sol Üst: Aylık Ciro & Kâr Marjı Trendi · Sağ Üst: Kategori Payı · Sol Alt: Bölge × Kanal · Sağ Alt: İptal/İade Riski.',
    connections: 'Alan düğmeleri gizlenmiş (Hide All Field Buttons), temiz etiketli Pivot Grafikler',
  },
];

export const ROADMAP_STEPS: RoadmapStep[] = [
  {
    step: 1,
    phase: 'Hazırlık',
    title: 'Ham Veri Mimarisini Kurma ve Excel Tablosuna (Ctrl+T) Çevirme',
    duration: '30 dk',
    tasks: [
      'Ham_Veri sayfasına 11 sütunlu veri setini aktarın ve Ctrl+T ile dinamik Excel Tablosu oluşturun.',
      'Tablo adını Tablo Tasarımı menüsünden tblSatislar olarak değiştirin.',
      'Veri Doğrulama ile Sehir_Bolge, Kategori, Kanal ve Durum yazım tutarlılığını kilitleyin.',
    ],
    deliverable: 'Temiz, dinamik genişleyen tblSatislar veri kaynağı',
  },
  {
    step: 2,
    phase: 'Modelleme',
    title: 'Yardımcı Sütunlar ve Hesaplanmış Alanları Tanımlama',
    duration: '25 dk',
    tasks: [
      'Brut_Tutar, Indirim_Tutari, Gerceklesen_Net_Ciro ve Net_Kar satır formüllerini ekleyin.',
      'İlk Pivot Tabloyu oluşturup PivotTable Çözümle > Hesaplanmış Alan menüsünden Kar_Marji_Yuzde ve Etkin_Indirim_Orani formüllerini yazın.',
      'Sayı biçimlerini (#.##0 ₺ ve %0,0) Pivot Alan Ayarları üzerinden sabitleyin.',
    ],
    deliverable: 'Doğru ağırlıklı ortalama ve kârlılık üreten hesaplama katmanı',
  },
  {
    step: 3,
    phase: 'Analiz',
    title: '4 Farklı Pivot Tablo ve Yüzdelik Görünüm Kurgusu',
    duration: '45 dk',
    tasks: [
      'Aylık Trend, Kategori/Ürün Kârlılığı, Bölge×Kanal Matrisi ve İptal/İade Riski Pivotlarını ayrı sayfalarda kurun.',
      'Değerleri Göster menüsünden "Genel Toplam %" ve "Öncekinden Fark %" görünümlerini ekleyin.',
      'Pivot Seçenekleri’nden "Güncellemede sütun genişliklerini otomatik sığdır" tikini kaldırın.',
    ],
    deliverable: '4 adet birbirinden bağımsız ama aynı kaynağa bağlı Pivot Tablo',
  },
  {
    step: 4,
    phase: 'Görselleştirme',
    title: 'Pivot Grafikler, Slicers, Timeline ve 16:9 Dashboard Tasarımı',
    duration: '50 dk',
    tasks: [
      'Dashboard sayfasında kılavuz çizgilerini (Gridlines) kapatın ve açık gri/beyaz kurumsal zemin hazırlayın.',
      '5 Slicer ve 1 Timeline ekleyip Sağ Tık > Rapor Bağlantıları üzerinden tüm Pivotlara bağlayın.',
      'KPI kutularını =GETPIVOTDATA (ÖZETVERİAL) formülleriyle Pivotlara bağlayarak dinamikleştirin.',
    ],
    deliverable: 'Tek tıkla güncellenen interaktif Excel Karar Destek Paneli',
  },
];
