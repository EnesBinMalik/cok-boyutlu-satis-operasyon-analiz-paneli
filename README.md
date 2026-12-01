<div align="center">

<img src="docs/01-kapak.png" alt="ÇOK BOYUTLU SATIŞ VE OPERASYON ANALİZ PANELİ — Enes Öztürk elmas imzalı kapak" width="100%">

# ÇOK BOYUTLU SATIŞ VE OPERASYON ANALİZ PANELİ

**Excel PivotTable ödevinin tarayıcı karşılığı: dört pivot, dilimleyiciler, Pareto/ABC segmentasyonu, what-if simülatörü ve temsilci kota paneli.**

[![Doğrulama](https://img.shields.io/badge/Do%C4%9Frulama-lint%20%2B%20build%20ge%C3%A7ti-2EA043?style=for-the-badge)](https://github.com/EnesBinMalik/cok-boyutlu-satis-operasyon-analiz-paneli)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white&style=for-the-badge)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6-3178C6?logo=typescript&logoColor=white&style=for-the-badge)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white&style=for-the-badge)](https://vite.dev/)

[![Elmas İmzalı](https://img.shields.io/badge/Elmas%20%C4%B0mzal%C4%B1-Enes%20%C3%96zt%C3%BCrk-D4AF37?style=for-the-badge&logo=diamond&logoColor=white)](https://github.com/EnesBinMalik)
[![Premium](https://img.shields.io/badge/Premium-Elmas%20Seri-F43F5E?style=for-the-badge)](https://github.com/EnesBinMalik/cok-boyutlu-satis-operasyon-analiz-paneli)
[![Durum](https://img.shields.io/badge/Durum-Tamamland%C4%B1-2EA043?style=for-the-badge)](https://github.com/EnesBinMalik/cok-boyutlu-satis-operasyon-analiz-paneli)
[![Lisans](https://img.shields.io/badge/Lisans-T%C3%BCm%20Haklar%20Sakl%C4%B1%C4%9F%C4%B1-6E7681?style=for-the-badge)](https://github.com/EnesBinMalik/cok-boyutlu-satis-operasyon-analiz-paneli)

<img src="docs/rozet-enes-ozturk.png" alt="Enes Öztürk beş kare yörüngeli elmas tamamlama rozeti" width="100%">

</div>

---

## Hakkında

**Çok Boyutlu Satış ve Operasyon Analiz Paneli**, `tblSatislar` adlı 180 kayıtlık örnek veri kümesi üzerinde çok boyutlu satış analizini yeniden kurar. Sabit bir tohumdan üretilen veri; 12 ay, 6 bölge, 4 kanal, 5 temsilci, 5 kategori ve 15 ürünü kapsar. Uygulama yedi bölüme ayrılmıştır: Analiz Paneli, Pivot Kurucu, Pareto ABC, Simülatör, Temsilci Kota, Ham Veri ve Ödev Planı.

Analiz Paneli; çapraz filtrelenen dilimleyiciler, 12 aylık zaman çizelgesi, dört KPI kartı ve dört hazır pivot barındırır. Pivot Kurucu sekiz boyut, beş metrik ve dört gösterim moduyla genel bir toplama motorudur. Pareto ABC yalnızca tamamlanan işlemler üzerinde yoğunlaşma ölçer; simülatör fiyat, iskonto, maliyet ve iade kurtarma kollarının kâr köprüsünü çıkarır. Temsilci Kota ekranı gerçekleşme, iskonto disiplini ve prim hakedişini tek tabloda birleştirir.

> Bu uygulamanın tasarımı, mimarisi ve elmas mührü **Enes Öztürk**'e aittir.

---

## Öne çıkan yetenekler

| Yetenek | Teknik karşılık |
| --- | --- |
| **180 işlem** | Sabit Mulberry32 tohumuyla üretilen 12 aylık 2026 veri kümesi. |
| **Çapraz dilimleme** | Bölge, kategori, kanal, temsilci ve durum filtreleri Excel mantığıyla birlikte çalışır. |
| **Zaman çizelgesi** | Tek ay, aralık veya tüm yıl seçimi; KPI ve pivotlar anlık güncellenir. |
| **Dört hazır pivot** | Aylık trend, kategori–ürün, bölge × kanal ve iptal/iade riski. |
| **Pivot Kurucu** | 8 boyut × 5 metrik × 4 gösterim modu; satır/sütun/genel toplam. |
| **Pareto ve ABC** | Dört boyut, üç metrik, ayarlanabilir A/B eşikleri ve kümülatif eğri. |
| **What-if simülatörü** | Dört kaydırıcı, hazır senaryolar ve dört parçalı etki köprüsü. |
| **Temsilci karnesi** | Kota gerçekleşmesi, marj, iskonto, iptal/iade ve prim katsayısı. |
| **Ham veri yönetimi** | Arama, durum sekmeleri, satır ekleme/silme ve CSV indirme. |
| **Ödev Planı** | 11 ham sütun, 7 hesaplanmış alan, 4 pivot tasarımı ve kontrol listesi. |
| **Elde yazılmış grafikler** | SVG ve CSS ile çubuk, çizgi ve yığılmış grafikler; grafik kütüphanesi yok. |
| **EÖ elmas mührü** | Beş farklı gerçek kare ve projeye özel elmas tamamlama rozeti. |

---

## Veri ve sayfa modeli

| Varlık / sayfa | Öğe | Anahtar / aralık | Açıklama |
| --- | --- | --- | --- |
| ``Sehir_Bolge`` | 6 | İstanbul, Ankara, İzmir, Bursa, Antalya, Gaziantep. | — |
| ``Kanal`` | 4 | B2B Kurumsal, E-Ticaret, Bayi Ağı, Pazaryeri. | — |
| ``Temsilci`` | 5 | Enes Öztürk, Selin Kaya, Mert Demir, Ayşe Yılmaz, Burak Arslan. | — |
| ``Kategori`` | 5 | Elektronik, Ofis & Ergonomi, Ağ & Güvenlik, Yazılım & Lisans, Aksesuar. | — |
| ``Urun`` | 15 | Katalog ürünleri; kategori ile ilişkili. | — |
| ``Durum`` | 3 | Tamamlandı 151, İade 15, İptal 14. | — |

---

## Hesaplama ve uygulama katmanı

| Katman | Uygulama |
| --- | --- |
| **Veri üretimi** | Mulberry32 PRNG, tohum `20260419`; 180 kayıt, 17 özellik. |
| **`DashboardView`** | Filtreler, KPI'lar, zaman çizelgesi ve dört memoize pivot. |
| **`PivotBuilderView`** | Map tabanlı genel toplayıcı; 8 × 5 × 4 kombinasyon. |
| **`ParetoAbcView`** | Önceki kümülatif değere göre A/B/C sınıfı; eşikler birbirine bağlı. |
| **`ScenarioSimulatorView`** | Fiyat −10…+20, iskonto −10…+10 puan, maliyet −15…+15, kurtarma 0…80. |
| **`RepQuotaView`** | Gerçekleşme = net ciro / kota; prim = net × oran × katsayı. |
| **Dışa aktarım** | UTF-8 BOM, noktalı virgül ayıraçlı ham veri CSV'si. |
| **Kalıcılık** | Yalnızca Ödev Planı kontrol listesi `localStorage` üzerinde tutulur. |

---

## Görsel seti — beş ayrı gerçek arayüz karesi

Aşağıdaki kapaklar, çalışan uygulamanın farklı ekran durumlarından alınmış **beş ayrı gerçek kareyi** gösterir. Her kare farklı bir görsel kompozisyonla işlenmiştir; aynı kare iki kapakta tekrar kullanılmaz.

### 1. Analiz paneli

`docs/01-kapak.png` — Dilimleyici rafı, 12 aylık zaman çizelgesi, dört KPI ve dört pivot kartı.

<img src="docs/01-kapak.png" alt="ÇOK BOYUTLU SATIŞ VE OPERASYON ANALİZ PANELİ — Analiz paneli, Enes Öztürk elmas imzalı gerçek arayüz karesi" width="100%">

### 2. Pivot Kurucu

`docs/02-kapak.png` — `Kategori` satırları, `Kanal` sütunları ve `Satır Toplamı %` gösterimi.

<img src="docs/02-kapak.png" alt="ÇOK BOYUTLU SATIŞ VE OPERASYON ANALİZ PANELİ — Pivot Kurucu, Enes Öztürk elmas imzalı gerçek arayüz karesi" width="100%">

### 3. Pareto ABC

`docs/03-kapak.png` — 80/20 eşikleri, kümülatif katkı eğrisi ve ABC sınıflandırma tablosu.

<img src="docs/03-kapak.png" alt="ÇOK BOYUTLU SATIŞ VE OPERASYON ANALİZ PANELİ — Pareto ABC, Enes Öztürk elmas imzalı gerçek arayüz karesi" width="100%">

### 4. Kâr simülatörü

`docs/04-kapak.png` — Kâr odaklı hazır senaryo, yeni marj ve dört parçalı etki köprüsü.

<img src="docs/04-kapak.png" alt="ÇOK BOYUTLU SATIŞ VE OPERASYON ANALİZ PANELİ — Kâr simülatörü, Enes Öztürk elmas imzalı gerçek arayüz karesi" width="100%">

### 5. Temsilci kota

`docs/05-kapak.png` — Beş temsilcinin gerçekleşme tablosu ve Mert Demir detay profili.

<img src="docs/05-kapak.png" alt="ÇOK BOYUTLU SATIŞ VE OPERASYON ANALİZ PANELİ — Temsilci kota, Enes Öztürk elmas imzalı gerçek arayüz karesi" width="100%">

---

## Kurulum

**Gereksinimler:** Node.js 20+ ve modern bir tarayıcı.

```bash
git clone https://github.com/EnesBinMalik/cok-boyutlu-satis-operasyon-analiz-paneli.git
cd cok-boyutlu-satis-operasyon-analiz-paneli
npm install
npm run dev
```

`npm install` ve `npm run dev` sonrası uygulama `http://localhost:3000` adresinde açılır. `Excel CSV İndir` düğmesi `tblSatislar_Enes_Ozturk_HamVeri.csv` dosyasını üretir; bu bir Excel çalışma kitabı değil, noktalı virgül ayıraçlı düz metin dosyasıdır. Ham veride yapılan ekleme ve silme işlemleri bellekte tutulur, sayfa yenilenince varsayılan küme geri gelir. `.env.example` yalnızca kaynak AI Studio şablonundan kalan isteğe bağlı bir dosyadır; uygulama herhangi bir AI anahtarı kullanmaz; çalışma zamanında API anahtarı gerekmez ve depoda gerçek anahtar yoktur.

Diğer komutlar:

```bash
npm run lint      # TypeScript tip kontrolü (tsc --noEmit)
npm run build     # Üretim derlemesi (dist/)
npm run preview   # Derlemeyi yerelde önizle
```

---

## Teknik mimari

```text
Enes Öztürk / Satış Analiz Stüdyosu
        │
        ▼
[ React 19 + TypeScript + Vite 8 ] ─► App.tsx ─► 7 bölüm
        │
        ├──► salesData ─────► Mulberry32 ─► 180 işlem · 17 alan
        ├──► Dashboard ─────► slicer ─► KPI ─► 4 pivot ─► SVG/CSS grafikler
        ├──► PivotBuilder ──► 8 boyut × 5 metrik × 4 gösterim
        ├──► ParetoAbc ─────► A/B/C eşikleri ─► kümülatif eğri
        ├──► Simulator ─────► 4 kol ─► etki köprüsü
        └──► RepQuota ──────► kota ─► gerçekleşme ─► prim katsayısı
```

### Kaynak dosya haritası

```text
src/App.tsx                       Yedi bölüm, gezinme, ham veri işlemleri ve CSV
src/components/DashboardView.tsx  Dilimleyiciler, KPI'lar, zaman çizelgesi, 4 pivot
src/components/PivotCharts.tsx    SVG/CSS grafik bileşenleri
src/components/PivotBuilderView.tsx     Genel pivot toplama motoru
src/components/ParetoAbcView.tsx        Yoğunlaşma ve ABC sınıflandırması
src/components/ScenarioSimulatorView.tsx What-if ve etki köprüsü
src/components/RepQuotaView.tsx         Kota ve prim yönetimi
src/components/RawDataView.tsx          Ham kayıt tablosu ve düzenleme
src/components/AssignmentPlanView.tsx   Excel ödev planı ve kontrol listesi
src/data/salesData.ts             Veri üretimi, boyutlar, biçimlendiriciler
src/data/assignmentPlan.ts        Sütun şeması, formüller, pivot tasarımları
```

---

## Dürüstlük notları

Aşağıdaki sınırlar bilinçli olarak belirtilmiştir; proje tanıtımında abartılı iddia kullanılmaz:

1. Veri kümesi sentetiktir; gerçek müşteri, sipariş veya muhasebe kaynağına bağlantı yoktur.
2. Excel/PivotTable işlevleri React durumunda yeniden uygulanmıştır; gerçek bir Excel dosyası indirilmez.
3. KPI '999 Adet' yalnızca tamamlanan işlemlerin adedidir; tüm durumların toplamı 1.176'dır.
4. "%16,1 risk" 29 adet iptal/iade işleminin 180 işleme oranıdır; ciro ağırlıklı bir oran değildir.
5. "Maks. İskonto Eşiği" yalnızca `(Aşım)` işareti üretir; prim hesabını veya listeyi değiştirmez.
6. On ekran gösterilen Pareto formülü ile kod arasında küçük bir uç value farkı vardır; birebir eşdeğerlik iddia edilmez.

---

## Doğrulama

`npm run lint` ve `npm run build` bu depoda başarıyla çalıştırıldı: **Doğrulama: lint + build geçti** — TypeScript 0 hata, Vite üretim derlemesi 0 hata.

Beş ham kare çalışan uygulamadan alındı; tüm kare çiftleri arasında belirgin piksel farkı ölçüldü ve tarayıcı `pageerror` sayısı **0** oldu. Altı PNG `PIL.verify()` ile doğrulandı; kapak ve rozet metinleri OCR ile kontrol edildi. Depoda gizli anahtar, yabancı üretim dosyası veya GitHub Actions iş akışı yoktur.

---

## İmza

<div align="center">

[![Geliştirici](https://img.shields.io/badge/Geli%C5%9Ftirici-Enes%20%C3%96zt%C3%BCrk-D4AF37?style=for-the-badge&logo=github&logoColor=white)](https://github.com/EnesBinMalik)
[![Elmas İmza](https://img.shields.io/badge/Elmas%20%C4%B0mza-Enes%20%C3%96zt%C3%BCrk-F43F5E?style=for-the-badge&logo=diamond&logoColor=white)](https://github.com/EnesBinMalik)

**Bu kod, beş görsel ve elmas tamamlama rozeti Enes Öztürk'ün kişisel imzasını taşır.**

© 2026 Enes Öztürk — Tüm hakları saklıdır.

</div>
