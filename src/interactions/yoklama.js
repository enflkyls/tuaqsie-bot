const { yoklama } = require('../database');
const { gizli } = require('../lib/yardimcilar');
const P = require('../lib/yoklamaPaneli');

async function durumDegistir(interaction, durum) {
    const messageId = interaction.message.id;

    if (!yoklama.getir(messageId)) {
        await gizli(interaction, '❌ Bu yoklama artık geçerli değil.');
        return;
    }

    yoklama.durumDegistir(messageId, interaction.user.id, durum);

    await interaction.update({
        embeds: [P.yoklamaEmbed(yoklama.getir(messageId))],
        components: [P.yoklamaButonlari()],
    });
}

module.exports = {
    // customId -> işleyici
    butonlar: {
        [P.BUTON.katil]: (interaction) => durumDegistir(interaction, 'katil'),
        [P.BUTON.katilma]: (interaction) => durumDegistir(interaction, 'katilma'),
    },
};
