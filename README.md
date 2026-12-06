# Tuaqsie Holding Bot (Node.js)

## Kurulum

1. Node.js 18 veya üstü kur.
2. Klasörde terminal aç:
   ```
   npm install
   ```
3. `.env.example` dosyasının adını `.env` yap ve içine token'ını yaz.
4. Botu başlat:
   ```
   npm start
   ```

## Klasör yapısı

```
src/
├── index.js              → Bot girişi, komut yükleme, hata yakalama
├── config.js             → Kanal ID'leri, renkler, görev aralığı
├── database.js           → SQLite tabloları ve tüm DB işlemleri
├── commands/             → Slash komutları (kategori kategori)
│   ├── gorev.js          → /gorevcagrisi
│   ├── yoklama.js        → /rollcall
│   ├── mesai.js          → /mesai-* komutları
│   ├── maas.js           → /maas-listesi, /maas-bilgi, /maas-ekle, /maas-kaldir
│   ├── yonetim.js        → /durum, /dm
│   ├── ses.js            → /sesegir, /sestenayril
│   └── yardim.js         → /yardim
├── interactions/
│   └── butonlar.js       → Mesai paneli + yoklama butonları
└── lib/                  → Embed'ler ve yardımcı fonksiyonlar
```

Yeni komut eklemek için `commands/` içindeki bir dosyanın dizisine
`{ data, adminOnly, execute }` objesi eklemen yeterli, otomatik yüklenir.
