const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const config = require('../config');
const { mesai } = require('../database');
const { sureHesapla, yoneticiMi } = require('../lib/yardimcilar');
const { mesaiPanelEmbed, mesaiButonlari } = require('../lib/mesaiPaneli');

function saatDakika() {
    return new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
}

module.exports = [
    // ==================================================
    // /mesai-baslat
    // ==================================================
    {
        data: new SlashCommandBuilder()
            .setName('mesai-baslat')
            .setDescription('Kendi mesaini başlatır.'),

        async execute(interaction) {
            const basladi = mesai.baslat(interaction.user.id);

            await interaction.reply({
                content: basladi
                    ? `🟢 **Mesain başarıyla başlatıldı!**\nBaşlangıç: ${saatDakika()}`
                    : '❌ Zaten aktif bir mesain bulunuyor!',
                flags: MessageFlags.Ephemeral,
            });
        },
    },

    // ==================================================
    // /mesai-durdur
    // ==================================================
    {
        data: new SlashCommandBuilder()
            .setName('mesai-durdur')
            .setDescription('Kendi mesaini durdurur.'),

        async execute(interaction) {
            const gecen = mesai.durdur(interaction.user.id);

            await interaction.reply({
                content: gecen === null
                    ? '❌ Aktif bir mesain bulunmuyor!'
                    : `🔴 **Mesain durduruldu!**\nBu mesai süresi: ${sureHesapla(gecen)}`,
                flags: MessageFlags.Ephemeral,
            });
        },
    },

    // ==================================================
    // /mesai-istatistik
    // ==================================================
    {
        data: new SlashCommandBuilder()
            .setName('mesai-istatistik')
            .setDescription('Mesai istatistiklerini gösterir.')
            .addUserOption((o) =>
                o.setName('kullanici').setDescription('Kontrol edilecek personel')),

        async execute(interaction) {
            const secilen = interaction.options.getUser('kullanici');

            if (secilen && secilen.id !== interaction.user.id && !yoneticiMi(interaction)) {
                await interaction.reply({
                    content: '❌ Başka personelin istatistiğini sadece yöneticiler görebilir.',
                    flags: MessageFlags.Ephemeral,
                });
                return;
            }

            const hedef = secilen ?? interaction.user;
            const { toplam, aktif } = mesai.bilgi(hedef.id);

            const embed = new EmbedBuilder()
                .setTitle('📊 TUAQSIE HOLDING • MESAİ İSTATİSTİĞİ')
                .setColor(config.renkler.koyuMavi)
                .addFields(
                    { name: '👤 Personel', value: `${hedef}` },
                    { name: '⏱️ Toplam Mesai', value: sureHesapla(toplam), inline: true },
                    { name: '📌 Durum', value: aktif ? '🟢 Aktif' : '🔴 Pasif', inline: true },
                )
                .setTimestamp();

            await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
        },
    },

    // ==================================================
    // /mesai-kontrol
    // ==================================================
    {
        adminOnly: true,
        data: new SlashCommandBuilder()
            .setName('mesai-kontrol')
            .setDescription('Personelin mesai durumunu kontrol eder.')
            .addUserOption((o) =>
                o.setName('kullanici').setDescription('Kontrol edilecek personel').setRequired(true)),

        async execute(interaction) {
            const kullanici = interaction.options.getUser('kullanici', true);
            const { toplam, aktif } = mesai.bilgi(kullanici.id);

            const embed = new EmbedBuilder()
                .setTitle('🔎 PERSONEL MESAİ KONTROLÜ')
                .setColor(config.renkler.mavi)
                .addFields(
                    { name: 'Personel', value: `${kullanici}` },
                    { name: 'Mesai Durumu', value: aktif ? '🟢 Mesai Başında' : '🔴 Mesai Dışında', inline: true },
                    { name: 'Toplam Süre', value: sureHesapla(toplam), inline: true },
                );

            await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
        },
    },

    // ==================================================
    // /mesai-panel
    // ==================================================
    {
        adminOnly: true,
        data: new SlashCommandBuilder()
            .setName('mesai-panel')
            .setDescription('Mesai panelini gönderir.'),

        async execute(interaction) {
            await interaction.reply({
                embeds: [mesaiPanelEmbed()],
                components: [mesaiButonlari()],
            });
        },
    },
];
