# Pitot-Statik Sistem ve Uçuş Göstergeleri | Sanal Ölçüm Laboratuvarı

**AEE 203 – Measurement Techniques and Instrumentation** (2026–2027 Güz Dönemi) dersi kapsamında geliştirilmiş, tarayıcı tabanlı ve çift dilli (**TR / EN**) etkileşimli ölçüm laboratuvarıdır.

Bu sanal laboratuvar, uçaklardaki temel pitot-statik uçuş göstergelerinin (**ASI**, **Barometrik Altimetre** ve **Varyometre / VSI**) fiziksel çalışma ilkelerini, statik ve dinamik ölçüm hatalarını (sıfır kayması/bias, yoğunluk farkı, 1. derece zaman sabiti gecikmesi) ve pnömatik tıkanma arızalarını gerçek zamanlı olarak deneyimlemek ve analitik olarak doğrulamak amacıyla tasarlanmıştır.

> **Canlı Demo (GitHub Pages):** [https://ilkerkok001.github.io/pitot-static-lab/](https://ilkerkok001.github.io/Pitot-Static-System-Flight-Instruments/)

---

## Temel Özellikler

* **Canlı Kokpit ve Pnömatik Tezgâh Simülatörü (`#sim`)**
  * **3 Etkileşimli SVG Uçuş Göstergesi:** Hava Hızı Göstergesi (ASI), Kollsman pencereli Barometrik Altimetre ve 1. derece gecikmeli Varyometre (VSI).
  * **Canlı Pnömatik Devre Şeması:** Toplam basınç (P<sub>t</sub>), statik basınç (P<sub>s</sub>), drenaj deliği ve alternatif statik valfi üzerindeki anlık basınçları ve tıkanma/hapsolma durumlarını renk kodlarıyla gösterir.
  * **Tam Kontrol Paneli:** Gerçek hava hızı (TAS), irtifa (h), tırmanış/alçalış hızı (RoC), gerçek QNH, ISA sıcaklık sapması (ΔT), Kollsman ayarı, VSI zaman sabiti (τ) ve 4 bağımsız arıza enjeksiyon anahtarı.
  * **8 Hazır Ders Senaryosu (Presets):** Normal düz uçuş, 10.000 ft IAS/TAS ayrışması, 20 hPa yanlış QNH hatası, VSI basamak testi, Pitot tıkanması, Pitot + Drenaj buzlanması, Statik port tıkanması ve Alternatif statik kaynak.
* **8 Bölümlü Yapılandırılmış Eğitim İçeriği**
  1. Pitot-Statik Sistem Ne Ölçer? (P<sub>t</sub>, P<sub>s</sub>, q ve ISA atmosferi)
  2. Ölçüm Zinciri ve Üç Göstergenin İç Yapısı (pasif, sapma tipi, analog sınıflandırma)
  3. Altimetre, Kollsman Ayarı (QNH) ve Sistematik Hata (*Zero Drift / Bias*)
  4. Hava Hızı Göstergesi (ASI): IAS ve TAS Neden Farklıdır?
  5. Varyometre (VSI) ve 1. Derece Dinamik Gecikme (τ) — *canlı HTML5 Canvas basamak tepkisi grafiği ile*
  6. Tıkanma ve Arıza Senaryoları Karşılaştırma Matrisi
  7. Yapılandırılmış Test Akışı, Canlı Bağımsız Analitik Doğrulama ve Model Sınırlamaları
  8. 6 Soruluk Geri Bildirimli Arıza Teşhis ve Teori Quizi
* **Çift Dil Desteği (TR / EN):** Üst menüden tek tıkla tüm sabit içerik, telemetri birimleri (`ft/dk` ↔ `ft/min`), uyarı mesajları, grafikler ve quiz anlık olarak Türkçe ve İngilizce arasında geçiş yapar.
* **Sıfır Bağımlılık:** Harici kütüphane veya derleme aracı gerektirmez; saf HTML5, CSS3 ve Vanilla JavaScript ile çevrimdışı çalışır.

---

## Fiziksel ve Matematiksel Model

Simülatör tüm göstergeleri sabit görseller yerine gerçek zamanlı fizik denklemlerinden hesaplar.

### ISA Troposfer Statik Basınç Modeli (h ≤ 36.089 ft)

```text
Ps(h) = P0 · (1 − L·h / T0) ^ ( g / (R·L) )
```

Burada L = 0,0065 K/m, g = 9,80665 m/s², R = 287,05287 J/(kg·K) ve g/(R·L) ≈ 5,25588'dir.

### Sıkıştırılamaz Bernoulli ve İşaretli Hava Hızı (M < 0,3)

```text
q = Pt − Ps = ½ · ρ · V_TAS²

V_IAS = √( 2 · q_ölç / ρ0 )
```

Burada ρ<sub>0</sub> = 1,225 kg/m³ standart deniz seviyesi hava yoğunluğudur.

### VSI 1. Derece Dinamik Tepki Modeli

```text
τ · d(VSI_gösterge)/dt + VSI_gösterge = VSI_gerçek
```

Basamak tırmanış girişi için analitik çözüm:

```text
VSI(t) = RoC · (1 − e^(−t/τ))
```

t = τ anında gösterge, gerçek değerin %63,2'sine ulaşır.

### Pnömatik Arıza Mantığı

* **Pitot tıkalı, drenaj açık:** P<sub>t,hat</sub> = P<sub>s</sub> ⇒ q<sub>ölç</sub> = 0 ⇒ ASI = 0 kt.
* **Pitot + drenaj tıkalı:** P<sub>t,hat</sub> tıkanma anındaki değerde kilitlenir (P<sub>t,hapsolmuş</sub>); irtifa değiştikçe P<sub>s</sub> değiştiğinden ASI altimetre gibi davranır.
* **Statik port tıkalı:** P<sub>s,hat</sub> kilitlenir; altimetre donar, VSI sıfıra iner, tırmanışta ASI olduğundan düşük hız okur.

---

## Bağımsız Doğrulama (Independent Validation)

Bölüm 7'deki **"Simülatörle Doğrula"** aracı, fizik motorunu 4 bağımsız analitik el hesabıyla canlı olarak karşılaştırır:

| Durum | Girdiler | Analitik El Hesabı | Doğrulanan Kavram |
| :--- | :--- | :--- | :--- |
| **V1** | h = 0 ft, TAS = 100 kt, QNH = 1013,25 hPa | q = 16,21 hPa, IAS = 100,0 kt | Deniz seviyesi kalibrasyonu |
| **V2** | h = 10.000 ft, TAS = 150 kt, ISA | P<sub>s</sub> = 696,82 hPa, IAS = 128,9 kt | İrtifa yoğunluk etkisi (ρ/ρ<sub>0</sub>) |
| **V3** | h = 0 ft, Gerçek QNH = 993,25, Ayar = 1013,25 | Okunan İrtifa = +550,9 ft | Kollsman sistematik bias |
| **V4** | RoC = +1000 ft/dk, τ = 6,0 s, t = 6,0 s | VSI(τ) = 632,1 ft/dk (%63,2) | 1. derece zaman sabiti |

---

## Model Varsayımları ve Sınırlamalar

* **Sıkıştırılabilirlik Sınırı:** ASI hesabı sıkıştırılamaz Bernoulli akışına dayanır (M < 0,3 için geçerlidir; daha yüksek hızlarda telemetri tablosunda uyarı gösterilir).
* **Atmosfer Sınırı:** Sabit sıcaklık düşüş oranlı (L = 0,0065 K/m) ISA troposfer modeli 36.089 ft altına kadar geçerlidir; stratosfer bölgesi modellenmemiştir.
* **Mekanik İdealizasyon:** Dişli boşluğu (backlash), kapsül histerezisi ve hücum açısına bağlı statik konum hatası (PEC) pedagojik sadelik amacıyla ihmal edilmiştir.

---

## Dosya Yapısı

```text
pitot-static-lab/
├── index.html   # Sayfa iskeleti, SVG kokpit kadranları, pnömatik şema ve 8 eğitim bölümü
├── style.css    # Koyu kokpit paneli ve açık akademik içerik teması (duyarlı tasarım)
├── sim.js       # ISA/Bernoulli fizik motoru, VSI Canvas grafiği, doğrulama ve quiz mantığı
├── i18n.js      # Türkçe / İngilizce (TR / EN) anlık dil değiştirme modülü
└── README.md    # Proje dokümantasyonu
```

---

## Kurulum ve Çalıştırma

### Yerel Bilgisayarda Çalıştırma

1. Depoyu klonlayın veya dosyaları aynı klasöre indirin:

   ```bash
   git clone https://github.com/<kullanici-adin>/<repo-adin>.git
   cd <repo-adin>
   ```

2. `index.html` dosyasını doğrudan herhangi bir modern web tarayıcısında açın **veya** VS Code'da **Live Server** eklentisi ile çalıştırın.

### GitHub Pages ile Yayınlama

1. Proje dosyalarını GitHub deposuna yükleyin (`main` dalı kök dizinine).
2. Depo ayarlarından **Settings → Pages → Source** bölümünde `Deploy from a branch` ve `main / (root)` seçeneğini kaydedin.
3. Birkaç dakika içinde site canlı bağlantı üzerinden erişilebilir olacaktır.

---

## Yapay Zekâ Kullanım Beyanı (AI Use Record)

AEE 203 ders yönergesi uyarınca, bu projenin arayüz prototiplenmesi, SVG kadran çizim yardımcıları ve çift dilli çeviri altyapısının oluşturulmasında üretken yapay zekâ araçlarından destek alınmıştır. Tüm fiziksel denklemler (ISA barometrik bağıntısı, Bernoulli denklemi, 1. derece VSI basamak tepkisi), birimler, tıkanma arıza senaryoları ve Bölüm 7'deki 4 referans doğrulama noktası ekip üyeleri tarafından bağımsız el hesapları ve ders kaynaklarıyla kontrol edilerek doğrulanmıştır.

---

## Kaynaklar

* Morris, A. S., & Langari, R. (2021). *Measurement and Instrumentation: Theory and Application* (3rd ed.). Academic Press / Elsevier.
* Federal Aviation Administration (FAA). *Instrument Flying Handbook* (FAA-H-8083-15B), Chapters 5–7.
* Holman, J. P. *Experimental Methods for Engineers* (8th ed.). McGraw-Hill.

---

## Ders ve Ekip Bilgileri

* **Üniversite / Bölüm:** Sivas Bilim ve Teknoloji Üniversitesi – Uçak Mühendisliği Bölümü
* **Ders:** AEE 203 Measurement Techniques and Instrumentation
* **Ders Sorumlusu:** Dr. Öğr. Üyesi H. Amiri
* **Hazırlayan:** İlker Kök
