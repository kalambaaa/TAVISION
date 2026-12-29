# TAVISION · SSTV İstasyonu

Windows için, analog kadranlı, eski cihaz görünümlü SSTV alıcı-vericisi. İnternet ve kurulum gerektirmez.

*A vintage-looking SSTV receiver and transmitter for Windows with analog meters. Works offline, no installation. Turkish interface.*

![Robot 36 yayını iç döngüyle geri çözülürken](ekran.png)

## Kullanım videosu

https://github.com/user-attachments/assets/8c60e5de-410e-443d-bf47-f7f13b502139

Türkçe anlatımlı, 2 dakika 46 saniye. Videodaki sinyaller yapay örneklerdir.

## Kullanım

1. **Releases** bölümünden `TAVISION.exe` dosyasını indirip çalıştırın.
2. Almak için **Dinle**'ye basın ve ses girişine izin verin. Bilgisayarda çalan sesi (örneğin bir WebSDR'ı) çözmek için **Bilgisayar sesi**'ni, kayıt çözmek için **Ses dosyası çöz**'ü kullanın.
3. Göndermek için resim ve mod seçip **Yayına çık**'a basın. **İç döngü** açıkken kendi yayınınız alıcı ekranında çözülür; ilk deneme için uygundur.

Bilgisayarda Google Chrome ya da Microsoft Edge bulunmalıdır; program penceresini bunlardan biriyle açar. EXE imzalı olmadığından Windows ilk açılışta SmartScreen uyarısı gösterebilir.

Ayarlar ve alınan resimler `%LOCALAPPDATA%\TAVISION` klasöründe durur; bu klasörü silmek hepsini siler.

`TAVISION.html` aynı programın tek dosyalık hâlidir ve Chrome ya da Edge'de doğrudan açılabilir. EXE ile HTML'nin arşivleri ayrıdır.

## Özellikler

- VIS kodundan mod tanıma; kod kaçtıysa çoğu modda senkron darbelerinden tanıma ya da elle başlatma
- Eğiklik ve frekans kaymasını otomatik düzeltme
- Dört ibreli gösterge: sinyal, sinyal/gürültü, video frekansı, çıkış
- Tayf ve şelale ekranı, resim arşivi
- VOX tonu, FSK kimlik (alma ve gönderme), WAV kaydı, seri porttan PTT (RTS ve DTR)

Sinyal kadranı bilgisayara gelen **sesin** seviyesini gösterir (S9 = −30 dBFS); anten girişindeki gücü ölçmez.

## Modlar (48)

| Aile | Modlar |
| --- | --- |
| Martin | M1, M2, M3, M4 |
| Scottie | S1, S2, S3, S4, DX |
| Robot | 24, 36, 72 renkli; 8, 12, 24 siyah-beyaz |
| PD | 50, 90, 120, 160, 180, 240, 290 |
| Pasokon | P3, P5, P7 |
| Wraase SC2 | 60, 120, 180 |
| AVT | 90 |
| MMSSTV | MP73/115/140/175, MR73/90/115/140/175, ML180/240/280/320 |
| MMSSTV dar bant | MN73/110/140, MC110/140/180 |

Desteklenmeyenler: dijital SSTV (HamDRM), FAX480, AVT 24 ve 94, Robot 12 renkli.

## Sınama durumu

48 modun tamamı, 15 dB sinyal/gürültü oranında yapay sinyalle uçtan uca denendi. Gerçek telsiz sinyali, seri PTT donanımı ve başka SSTV programlarıyla karşılıklı çalışma henüz denenmedi. AVT 90'da satır senkronu olmadığından eğiklik otomatik düzeltilmez; **Eğiklik** düğmesi kullanılır.

## Kaynaktan derleme

Windows ile gelen .NET Framework derleyicisi yeterlidir:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File kaynak\derle.ps1
```

| Dosya | İçerik |
| --- | --- |
| `kaynak/cekirdek.js` | Mod tablosu, kodlayıcı, çözücü |
| `kaynak/arayuz.html` | Arayüz |
| `kaynak/kabuk.cs` | EXE kabuğu |
| `kaynak/simge.ps1` | Program simgesini çizer |
| `kaynak/sinama.html` | Sınama sayfası |

## Teşekkür

Mod zamanlamaları için [MMSSTV](https://github.com/n5ac/mmsstv) ve [slowrx](https://github.com/windytan/slowrx) kaynak kodlarından yararlanıldı.

Telsizden yayın yapmak için amatör telsizcilik belgesi gerekir.
