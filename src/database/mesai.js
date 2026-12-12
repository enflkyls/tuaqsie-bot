const db = require('./baglanti');

const MAX_KANAL = 3;

const simdi = () => new Date().toISOString();
const saniyeFarki = (bas, bit) => Math.max(0, Math.floor((new Date(bit) - new Date(bas)) / 1000));

const aktifKayit = (userId) =>
    db.prepare('SELECT * FROM mesai_kayitlari WHERE user_id = ? AND bitis IS NULL').get(userId);

module.exports = {
    MAX_KANAL,

    // ---------------- MESAİ KANALLARI ----------------

    kanallar() {
        return db.prepare('SELECT channel_id FROM mesai_kanallari').all().map((k) => k.channel_id);
    },

    /** @returns {'eklendi'|'var'|'dolu'} */
    kanalEkle(kanalId) {
        const mevcut = this.kanallar();
        if (mevcut.includes(kanalId)) return 'var';
        if (mevcut.length >= MAX_KANAL) return 'dolu';

        db.prepare('INSERT INTO mesai_kanallari (channel_id) VALUES (?)').run(kanalId);
        return 'eklendi';
    },

    /** @returns {boolean} true: kaldırıldı, false: zaten mesai kanalı değildi */
    kanalKaldir(kanalId) {
        return db.prepare('DELETE FROM mesai_kanallari WHERE channel_id = ?').run(kanalId).changes > 0;
    },

    // ---------------- OTURUMLAR ----------------

    /** @returns {boolean} true: başlatıldı, false: zaten aktif mesaisi var */
    baslat(userId, kanalId) {
        const zaman = simdi();
        return db.prepare(`
            INSERT OR IGNORE INTO mesai_kayitlari (user_id, kanal_id, baslangic, son_gorulme)
            VALUES (?, ?, ?, ?)
        `).run(userId, kanalId, zaman, zaman).changes > 0;
    },

    /** Mesai kanalları arasında geçişte süre kesilmez, sadece kanal güncellenir. */
    kanalDegistir(userId, kanalId) {
        db.prepare('UPDATE mesai_kayitlari SET kanal_id = ? WHERE user_id = ? AND bitis IS NULL')
            .run(kanalId, userId);
    },

    /** @returns {{ saniye: number, toplam: number } | null} aktif mesai yoksa null */
    bitir(userId, bitis = simdi()) {
        const kayit = aktifKayit(userId);
        if (!kayit) return null;

        const saniye = saniyeFarki(kayit.baslangic, bitis);

        db.prepare('UPDATE mesai_kayitlari SET bitis = ?, saniye = ? WHERE id = ?')
            .run(bitis, saniye, kayit.id);

        return { saniye, toplam: this.toplam(userId) };
    },

    aktifler() {
        return db.prepare('SELECT * FROM mesai_kayitlari WHERE bitis IS NULL').all();
    },

    /** Bot çalıştığı sürece aktif kayıtların "son görülme" zamanını yeniler (çökme koruması). */
    kalpAtisi() {
        db.prepare('UPDATE mesai_kayitlari SET son_gorulme = ? WHERE bitis IS NULL').run(simdi());
    },

    // ---------------- İSTATİSTİK ----------------

    /** Kişinin toplam mesai süresi (saniye), aktif mesai dahil. */
    toplam(userId) {
        return this.liste().find((k) => k.userId === userId)?.toplam ?? 0;
    },

    /** @returns {{ userId: string, toplam: number, aktif: boolean }[]} çoktan aza sıralı */
    liste() {
        return db.prepare(`
            SELECT user_id,
                   COALESCE(SUM(CASE WHEN bitis IS NULL THEN 0 ELSE saniye END), 0) AS kapali,
                   MIN(CASE WHEN bitis IS NULL THEN baslangic END) AS aktif_baslangic
            FROM mesai_kayitlari
            GROUP BY user_id
        `).all()
            .map((k) => ({
                userId: k.user_id,
                aktif: k.aktif_baslangic !== null,
                toplam: k.kapali + (k.aktif_baslangic ? saniyeFarki(k.aktif_baslangic, simdi()) : 0),
            }))
            .sort((a, b) => b.toplam - a.toplam);
    },
};
