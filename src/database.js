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

    CREATE TABLE IF NOT EXISTS maas_kisileri (
        user_id  TEXT PRIMARY KEY,
        rutbe    TEXT NOT NULL,
        miktar   INTEGER NOT NULL,
        aciklama TEXT,
        ekleyen  TEXT,
        tarih    TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS maazeretler (
        message_id     TEXT PRIMARY KEY,
        user_id        TEXT NOT NULL,
        gun            INTEGER NOT NULL,
        aciklama       TEXT NOT NULL,
        durum          TEXT NOT NULL DEFAULT 'bekliyor' CHECK (durum IN ('bekliyor', 'onaylandi', 'reddedildi')),
        karar_veren    TEXT,
        karar_aciklama TEXT,
        tarih          TEXT NOT NULL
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

    /** Tüm kayıtlar, toplam süreye göre çoktan aza. */
    liste() {
        return db.prepare('SELECT user_id FROM mesailer').all()
            .map((k) => ({ userId: k.user_id, ...this.bilgi(k.user_id) }))
            .sort((x, y) => y.toplam - x.toplam);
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
// MAAŞ (kişi bazlı)
// ==================================================

const maas = {
    listele() {
        return db.prepare('SELECT * FROM maas_kisileri ORDER BY miktar DESC').all();
    },

    getir(userId) {
        return db.prepare('SELECT * FROM maas_kisileri WHERE user_id = ?').get(userId);
    },

    /** Kişi zaten listedeyse bilgilerini günceller. */
    ekle({ userId, rutbe, miktar, aciklama, ekleyen }) {
        db.prepare(`
            INSERT OR REPLACE INTO maas_kisileri (user_id, rutbe, miktar, aciklama, ekleyen, tarih)
            VALUES (?, ?, ?, ?, ?, ?)
        `).run(userId, rutbe, miktar, aciklama, ekleyen, new Date().toISOString());
    },

    /** @returns {boolean} true: silindi, false: kişi listede yok */
    kaldir(userId) {
        return db.prepare('DELETE FROM maas_kisileri WHERE user_id = ?').run(userId).changes > 0;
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

// ==================================================
// MAAZERET
// ==================================================

const maazeret = {
    olustur({ messageId, userId, gun, aciklama }) {
        db.prepare(`
            INSERT INTO maazeretler (message_id, user_id, gun, aciklama, tarih)
            VALUES (?, ?, ?, ?, ?)
        `).run(messageId, userId, gun, aciklama, new Date().toISOString());
    },

    getir(messageId) {
        return db.prepare('SELECT * FROM maazeretler WHERE message_id = ?').get(messageId);
    },

    /** @returns {boolean} true: karar kaydedildi, false: zaten karara bağlanmış */
    karar({ messageId, durum, kararVeren, kararAciklama }) {
        return db.prepare(`
            UPDATE maazeretler
            SET durum = ?, karar_veren = ?, karar_aciklama = ?
            WHERE message_id = ? AND durum = 'bekliyor'
        `).run(durum, kararVeren, kararAciklama, messageId).changes > 0;
    },
};

module.exports = { db, maazeret, mesai, maas, yoklama };
