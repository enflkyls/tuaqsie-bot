const db = require('./baglanti');

module.exports = {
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
