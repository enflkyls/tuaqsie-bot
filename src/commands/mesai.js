const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const config = require('../config');
const { mesai } = require('../database');
const { sureHesapla, mesaiRolunde } = require('../lib/yardimcilar');
const { mesaiPanelEmbed, mesaiButonlari } = require('../lib/mesaiPaneli');

function saatDakika() {
    return new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
}

function rolYok(interaction) {
    return interaction.reply({
        content: '❌ Mesai sistemini sadece yetkili rol kullanabilir.',
        flags: MessageFlags.Ephemeral,
    });
}

const LISTE_SINIRI = 40;

module.exports = [
    // ==================================================
    // /mesai-baslat
    // ==================================================
    {
        data: new SlashCommandBuilder()
            .setName('mesai-baslat')
            .setDescription('Kendi mesaini başlatır.'),

        async execute(interaction) {
            if (!mesaiRolunde(interaction)) return rolYok(interaction);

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
            if (!mesaiRolunde(interaction)) return rolYok(interaction);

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
    // /mesai-istatistik  →  mesai rolündekilerin herkese açık listesi
    // ==================================================
    {
        data: new SlashCommandBuilder()
            .setName('mesai-istatistik')
            .setDescription('Mesai rolündeki personelin mesai listesini gösterir.'),

        async execute(interaction) {
            await interaction.deferReply();

            // Rolü kaybedenler / sunucudan çıkanlar listeden düşer
            const sonuclar = await Promise.all(
                mesai.liste().map(async (k) => {
                    const uye = await interaction.guild.members.fetch(k.userId).catch(() => null);
                    return uye?.roles.cache.has(config.roller.mesai) ? k : null;
                }),
            );
            const liste = sonuclar.filter(Boolean);

            const embed = new EmbedBuilder()
                .setTitle('📊 TUAQSIE HOLDING • MESAİ İSTATİSTİĞİ')
                .setColor(config.renkler.koyuMavi)
                .setTimestamp();

            if (liste.length === 0) {
                embed.setDescription('Henüz kayıtlı mesai bulunmuyor.');
            } else {
                const satirlar = liste.slice(0, LISTE_SINIRI).map((k, i) =>
                    `**${i + 1}.** <@${k.userId}> • ${sureHesapla(k.toplam)} • ${k.aktif ? '🟢 Aktif' : '🔴 Pasif'}`);

                if (liste.length > LISTE_SINIRI) {
                    satirlar.push(`... ve ${liste.length - LISTE_SINIRI} kişi daha`);
                }

                embed
                    .setDescription(satirlar.join('\n'))
                    .setFooter({ text: `Toplam ${liste.length} personel` });
            }

            await interaction.editReply({ embeds: [embed], allowedMentions: { parse: [] } });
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
