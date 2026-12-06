const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const config = require('../config');
const { ayarlar } = require('../database');
const { gorevGonder } = require('../lib/gorevCagrisi');

module.exports = [
    // ==================================================
    // /otomatik-baslat
    // ==================================================
    {
        adminOnly: true,
        data: new SlashCommandBuilder()
            .setName('otomatik-baslat')
            .setDescription('Otomatik görev çağrısını başlatır.'),

        async execute(interaction) {
            ayarlar.yaz('otomatik_aktif', '1');
            ayarlar.yaz('son_gorev', new Date().toISOString());

            const dk = config.otomatikGorev.aralikDakika;

            await interaction.reply({
                content:
                    '🟢 **OTOMATİK GÖREV ÇAĞRISI BAŞLATILDI!**\n\n' +
                    `• İlk duyuru: ${dk} dakika sonra\n` +
                    `• Sonraki duyurular: Her ${dk} dakikada bir\n` +
                    '• Otomatik kapanma: Yok\n' +
                    '• Saat sınırı: Yok',
                flags: MessageFlags.Ephemeral,
            });
        },
    },

    // ==================================================
    // /otomatik-durdur
    // ==================================================
    {
        adminOnly: true,
        data: new SlashCommandBuilder()
            .setName('otomatik-durdur')
            .setDescription('Otomatik görev çağrısını durdurur.'),

        async execute(interaction) {
            ayarlar.yaz('otomatik_aktif', '0');

            await interaction.reply({
                content:
                    '🔴 **OTOMATİK GÖREV ÇAĞRISI DURDURULDU!**\n\n' +
                    'Otomatik duyurular durduruldu.\n' +
                    'Manuel /gorevcagrisi komutu çalışmaya devam eder.',
                flags: MessageFlags.Ephemeral,
            });
        },
    },

    // ==================================================
    // /gorevcagrisi
    // ==================================================
    {
        adminOnly: true,
        data: new SlashCommandBuilder()
            .setName('gorevcagrisi')
            .setDescription('Manuel görev çağrısı gönderir.'),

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
