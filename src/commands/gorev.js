const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const { gorevGonder } = require('../lib/gorevCagrisi');

module.exports = [
    // ==================================================
    // /gorevcagrisi
    // ==================================================
    {
        kategori: '🚨 GÖREV SİSTEMİ',
        adminOnly: true,
        data: new SlashCommandBuilder()
            .setName('gorevcagrisi')
            .setDescription('Görev çağrısı gönderir.'),

        async execute(interaction) {
            await interaction.deferReply({ flags: MessageFlags.Ephemeral });

            const basarili = await gorevGonder(interaction.client);

            await interaction.editReply(
                basarili
                    ? '✅ Tuaqsie Holding görev çağrısı gönderildi!'
                    : '❌ Görev çağrısı gönderilemedi!',
            );
        },
    },
];
