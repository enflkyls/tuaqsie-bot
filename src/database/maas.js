const db = require('./baglanti');

module.exports = {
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
