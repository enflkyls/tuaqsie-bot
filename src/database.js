const path = require('node:path');
const Database = require('better-sqlite3');

// ==================================================
// BAĞLANTI + TABLOLAR
// ==================================================

const db = new Database(path.join(__dirname, '..', 'tuaqsie_holding.db'));
db.pragma('journal_mode = WAL');

db.exec(`
    CREATE TABLE IF NOT EXISTS mesailer (
        user_id       TEXT PRIMARY KEY,
        baslangic     TEXT,
        toplam_saniye INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS maas_listesi (
        id       INTEGER PRIMARY KEY AUTOINCREMENT,
        gorev    TEXT NOT NULL,
        miktar   INTEGER NOT NULL,
        aciklama TEXT
    );

    CREATE TABLE IF NOT EXISTS ayarlar (
        anahtar TEXT PRIMARY KEY,
        deger   TEXT
    );

    CREATE TABLE IF NOT EXISTS yoklamalar (
        message_id TEXT PRIMARY KEY,
        saat       TEXT NOT NULL,
        mekan      TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS yoklama_katilim (
        message_id TEXT NOT NULL,
        user_id    TEXT NOT NULL,
        durum      TEXT NOT NULL CHECK (durum IN ('katil', 'katilma')),
        PRIMARY KEY (message_id, user_id)
    );
`);

// ==================================================
// AYARLAR
// ==================================================

const ayarlar = {
    oku(anahtar, varsayilan = null) {
        const kayit = db.prepare('SELECT deger FROM ayarlar WHERE anahtar = ?').get(anahtar);
        return kayit ? kayit.deger : varsayilan;
    },

    yaz(anahtar, deger) {
        db.prepare('INSERT OR REPLACE INTO ayarlar (anahtar, deger) VALUES (?, ?)')
            .run(anahtar, String(deger));
    },
};

// ==================================================
// MESAİ
// ==================================================

const mesai = {
    getir(userId) {
        return db.prepare('SELECT * FROM mesailer WHERE user_id = ?').get(userId);
    },

    /** @returns {boolean} true: başlatıldı, false: zaten aktif */
    baslat(userId) {
        const kayit = this.getir(userId);
        if (kayit?.baslangic) return false;

        const simdi = new Date().toISOString();

        if (kayit) {
            db.prepare('UPDATE mesailer SET baslangic = ? WHERE user_id = ?').run(simdi, userId);
        } else {
            db.prepare('INSERT INTO mesailer (user_id, baslangic, toplam_saniye) VALUES (?, ?, 0)')
                .run(userId, simdi);
        }

        return true;
    },

    /** @returns {number|null} Bu mesaide geçen saniye, aktif mesai yoksa null */
    durdur(userId) {
        const kayit = this.getir(userId);
        if (!kayit?.baslangic) return null;

        const gecen = gecenSaniye(kayit.baslangic);

        db.prepare('UPDATE mesailer SET baslangic = NULL, toplam_saniye = ? WHERE user_id = ?')
            .run(kayit.toplam_saniye + gecen, userId);

        return gecen;
    },

    /** @returns {{ toplam: number, aktif: boolean }} */
    bilgi(userId) {
        const kayit = this.getir(userId);
        if (!kayit) return { toplam: 0, aktif: false };

        const aktif = kayit.baslangic !== null;
        const toplam = kayit.toplam_saniye + (aktif ? gecenSaniye(kayit.baslangic) : 0);

        return { toplam, aktif };
    },
};

function gecenSaniye(isoTarih) {
    return Math.floor((Date.now() - new Date(isoTarih).getTime()) / 1000);
}

// ==================================================
// MAAŞ LİSTESİ
// ==================================================

const maas = {
    listele() {
        return db.prepare('SELECT * FROM maas_listesi ORDER BY miktar DESC').all();
    },

    ekle(gorev, miktar, aciklama) {
        db.prepare('INSERT INTO maas_listesi (gorev, miktar, aciklama) VALUES (?, ?, ?)')
            .run(gorev, miktar, aciklama);
    },

    /** @returns {boolean} true: silindi, false: bulunamadı */
    kaldir(gorev) {
        const kayit = db.prepare('SELECT id FROM maas_listesi WHERE gorev = ?').get(gorev);
        if (!kayit) return false;

        db.prepare('DELETE FROM maas_listesi WHERE id = ?').run(kayit.id);
        return true;
    },
};

// ==================================================
// YOKLAMA (bot yeniden başlasa da butonlar çalışır)
// ==================================================

const yoklama = {
    olustur(messageId, saat, mekan) {
        db.prepare('INSERT INTO yoklamalar (message_id, saat, mekan) VALUES (?, ?, ?)')
            .run(messageId, saat, mekan);
    },

    getir(messageId) {
        const bilgi = db.prepare('SELECT * FROM yoklamalar WHERE message_id = ?').get(messageId);
        if (!bilgi) return null;

        const katilimlar = db.prepare('SELECT user_id, durum FROM yoklama_katilim WHERE message_id = ?')
            .all(messageId);

        return {
            saat: bilgi.saat,
            mekan: bilgi.mekan,
            katilanlar: katilimlar.filter((k) => k.durum === 'katil').map((k) => k.user_id),
            katilmayanlar: katilimlar.filter((k) => k.durum === 'katilma').map((k) => k.user_id),
        };
    },

    /** Aynı butona tekrar basılırsa seçim kaldırılır, diğerine basılırsa değişir. */
    durumDegistir(messageId, userId, durum) {
        const mevcut = db.prepare('SELECT durum FROM yoklama_katilim WHERE message_id = ? AND user_id = ?')
            .get(messageId, userId);

        if (mevcut?.durum === durum) {
            db.prepare('DELETE FROM yoklama_katilim WHERE message_id = ? AND user_id = ?')
                .run(messageId, userId);
        } else {
            db.prepare('INSERT OR REPLACE INTO yoklama_katilim (message_id, user_id, durum) VALUES (?, ?, ?)')
                .run(messageId, userId, durum);
        }
    },
};

module.exports = { db, ayarlar, mesai, maas, yoklama };
