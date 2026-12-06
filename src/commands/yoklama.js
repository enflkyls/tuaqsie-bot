const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const config = require('../config');
const { yoklama } = require('../database');
const { kanalBul } = require('../lib/yardimcilar');
const { yoklamaEmbed, yoklamaButonlari } = require('../lib/yoklamaPaneli');

module.exports = [
    // ==================================================
    // /rollcall
    // ==================================================
    {
        adminOnly: true,
        data: new SlashCommandBuilder()
            .setName('rollcall')
            .setDescription('Personel yoklaması oluşturur.')
            .addStringOption((o) =>
                o.setName('saat').setDescription('Toplantı saati').setRequired(true))
            .addStringOption((o) =>
                o.setName('mekan').setDescription('Toplantı mekanı').setRequired(true)),

        async execute(interaction) {
            await interaction.deferReply({ flags: MessageFlags.Ephemeral });

            const kanal = await kanalBul(interaction.client, config.kanallar.yoklama);

            if (!kanal?.isTextBased()) {
                await interaction.editReply('❌ Yoklama kanalı bulunamadı!');
                return;
            }

            const saat = interaction.options.getString('saat', true);
            const mekan = interaction.options.getString('mekan', true);

            const mesaj = await kanal.send({
                content: '@everyone',
                embeds: [yoklamaEmbed({ saat, mekan, katilanlar: [], katilmayanlar: [] })],
                components: [yoklamaButonlari()],
                allowedMentions: { parse: ['everyone'] },
            });

            yoklama.olustur(mesaj.id, saat, mekan);

            await interaction.editReply('✅ Personel yoklaması gönderildi!');
        },
    },
];
