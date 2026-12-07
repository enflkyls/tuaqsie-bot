// Tüm veritabanı işlemleri tek yerden: const { maas, yoklama } = require('../database');
module.exports = {
    maas: require('./maas'),
    yoklama: require('./yoklama'),
    maazeret: require('./maazeret'),
    rapor: require('./rapor'),
};
