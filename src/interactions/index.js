const yoklama = require('./yoklama');
const maazeret = require('./maazeret');
const rapor = require('./rapor');

// Buton customId -> işleyici
const butonlar = {
    ...yoklama.butonlar,
    ...maazeret.butonlar,
};

// Form (modal) customId öneki -> işleyici
const modaller = [maazeret, rapor].map((m) => [m.modalOnek, m.modalIsle]);

/**
 * Buton ve form gönderimlerini ilgili özelliğe yönlendirir.
 * @returns {Promise<boolean>} etkileşim işlendiyse true
 */
async function etkilesimIsle(interaction) {
    if (interaction.isButton()) {
        const isleyici = butonlar[interaction.customId];
        if (!isleyici) return false;

        await isleyici(interaction);
        return true;
    }

    if (interaction.isModalSubmit()) {
        const eslesme = modaller.find(([onek]) => interaction.customId.startsWith(onek));
        if (!eslesme) return false;

        await eslesme[1](interaction);
        return true;
    }

    return false;
}

module.exports = {
    maas: require('./maas'),
    yoklama: require('./yoklama'),
    mesai: require('./mesai'),
    maazeret: require('./maazeret'),
    rapor: require('./rapor'),
};
