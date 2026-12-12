# Tuaqsie Holding Bot (Node.js)

## Kurulum

1. Node.js 22.13 veya üstü kur.
2. Klasörde terminal aç:
   ```
   npm install
   ```
3. `.env.example` dosyasının adını `.env` yap, içine bot token'ını yaz.
4. Developer Portal → Bot → **Server Members Intent**'i aç (`/dm-rol` için gerekli).
5. Botu başlat:
   ```
   npm start
   ```

> `.env` ve `*.db` dosyaları `.gitignore` içinde, GitHub'a gitmez. Token'ı asla koda yazma.

## Komutlar

| Sistem | Komutlar |
| --- | --- |
| Personel | `/rollcall` |
| Mesai | `/mesai-kanal-ekle` `/mesai-kanal-kaldir` `/mesai-kanallari` `/mesai-istatistik` |
| Maaş | `/maas-listesi` `/maas-bilgi` `/maas-ekle` `/maas-kaldir` |
| Maazeret | `/maazeret-bildir` |
| Rapor | `/gunluk-rapor` |
| Görev | `/gorevcagrisi` |
| Yönetim | `/durum` `/dm` `/dm-rol` |
| Ses | `/sesegir` `/sestenayril` |
| Diğer | `/yardim` (komut listesini kendisi üretir) |

## Klasör yapısı

```
src/
├── index.js                → Giriş: client, olay dinleyicileri, hata yakalama
├── config.js               → Kanal/rol ID'leri, renkler
├── commands/               → Slash komutları (sistem başına bir dosya)
├── interactions/           → Buton ve form (modal) işleyicileri
│   ├── index.js            → Etkileşimleri doğru özelliğe yönlendirir
│   ├── yoklama.js
│   ├── maazeret.js
│   └── rapor.js
├── database/               → SQLite: bağlantı + tablolar + her sistem için ayrı dosya
└── lib/
    ├── komutYukleyici.js   → commands/ klasörünü otomatik yükler
    ├── mesaiTakip.js       → Ses kanalına girince/çıkınca mesai başlatır/bitirir
    ├── yardimcilar.js      → Ortak yardımcı fonksiyonlar
    └── *Paneli.js          → Embed ve buton tasarımları
```

## Yeni komut ekleme

`commands/` altındaki bir dosyanın dizisine şu objeyi ekle, başka bir yere dokunman gerekmez
(`/yardim` listesi de kendiliğinden güncellenir):

```js
{
    kategori: '📋 PERSONEL SİSTEMİ',   // /yardim'de hangi başlıkta görüneceği
    adminOnly: true,                    // sadece yöneticiler (menüde de gizlenir)
    data: new SlashCommandBuilder().setName('ornek').setDescription('Açıklama'),
    async execute(interaction) { /* ... */ },
}
```
