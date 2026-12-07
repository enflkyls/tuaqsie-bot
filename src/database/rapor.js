const db = require('./baglanti');

module.exports = {
    ekle({ userId, isletme, baslangic, bitis, kazanc, bilgi }) {
        db.prepare(`
            INSERT INTO gunluk_raporlar (user_id, isletme, baslangic, bitis, kazanc, bilgi, tarih)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(userId, isletme, baslangic, bitis, kazanc, bilgi, new Date().toISOString());
    },
};
