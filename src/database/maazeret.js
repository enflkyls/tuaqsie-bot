const db = require('./baglanti');

module.exports = {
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
