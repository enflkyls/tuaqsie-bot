const { MessageFlags } = require('discord.js');
const { mesai, yoklama } = require('../database');
const { sureHesapla, mesaiRolunde } = require('../lib/yardimcilar');
const MESAI = require('../lib/mesaiPaneli');
const YOKLAMA = require('../lib/yoklamaPaneli');
const MAAZERET = require('../lib/maazeretPaneli');
const { kararFormuAc } = require('./maazeret');

// customId -> işleyici
const isleyiciler = {
    // ---------------- MESAİ PANELİ ----------------
    async [MESAI.BUTON.baslat](interaction) {
        if (!mesaiRolunde(interaction)) return rolYok(interaction);

        const basladi = mesai.baslat(interaction.user.id);

        await interaction.reply({
            content: basladi ? '🟢 Mesain başlatıldı!' : '❌ Zaten mesai içerisindesin!',
            flags: MessageFlags.Ephemeral,
        });
    },

    async [MESAI.BUTON.durdur](interaction) {
        if (!mesaiRolunde(interaction)) return rolYok(interaction);

        const gecen = mesai.durdur(interaction.user.id);

        await interaction.reply({
            content: gecen === null
                ? '❌ Aktif mesain bulunmuyor!'
                : `🔴 Mesain durduruldu!\nGeçen süre: ${sureHesapla(gecen)}`,
            flags: MessageFlags.Ephemeral,
        });
    },

    // ---------------- MAAZERET ----------------
    [MAAZERET.BUTON.onayla]: (interaction) => kararFormuAc(interaction, 'onaylandi'),
    [MAAZERET.BUTON.reddet]: (interaction) => kararFormuAc(interaction, 'reddedildi'),

    // ---------------- YOKLAMA ----------------
    [YOKLAMA.BUTON.katil]: (interaction) => yoklamaGuncelle(interaction, 'katil'),
    [YOKLAMA.BUTON.katilma]: (interaction) => yoklamaGuncelle(interaction, 'katilma'),
};

function rolYok(interaction) {
    return interaction.reply({
        content: '❌ Mesai sistemini sadece yetkili rol kullanabilir.',
        flags: MessageFlags.Ephemeral,
    });
}

async function yoklamaGuncelle(interaction, durum) {
    const messageId = interaction.message.id;

    if (!yoklama.getir(messageId)) {
        await interaction.reply({ content: '❌ Bu yoklama artık geçerli değil.', flags: MessageFlags.Ephemeral });
        return;
    }

    yoklama.durumDegistir(messageId, interaction.user.id, durum);

    await interaction.update({
        embeds: [YOKLAMA.yoklamaEmbed(yoklama.getir(messageId))],
        components: [YOKLAMA.yoklamaButonlari()],
    });
}

/** @returns {boolean} buton bu dosyada tanımlıysa true */
async function butonIsle(interaction) {
    const isleyici = isleyiciler[interaction.customId];
    if (!isleyici) return false;

    await isleyici(interaction);
    return true;
}

module.exports = { butonIsle };
