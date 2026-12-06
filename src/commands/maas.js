const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const config = require('../config');
const { maas } = require('../database');
const { sayiFormatla } = require('../lib/yardimcilar');

const EMBED_ALAN_SINIRI = 25;

module.exports = [
    // ==================================================
    // /maas-listesi
    // ==================================================
    {
        adminOnly: true,
        data: new SlashCommandBuilder()
            .setName('maas-listesi')
            .setDescription('Personel maaş listesini gösterir.'),

        async execute(interaction) {
            const kayitlar = maas.listele();

            const embed = new EmbedBuilder()
                .setTitle('💰 TUAQSIE HOLDING • MAAŞ LİSTESİ')
                .setColor(config.renkler.altin);

            if (kayitlar.length === 0) {
                embed.setDescription('Henüz maaş listesine kayıt eklenmemiş.');
            } else {
                embed.addFields(
                    kayitlar.slice(0, EMBED_ALAN_SINIRI).map((k) => ({
                        name: `💼 ${k.gorev}`,
                        value: `**Maaş:** ${sayiFormatla(k.miktar)} $\n**Açıklama:** ${k.aciklama}`,
                    })),
                );

                if (kayitlar.length > EMBED_ALAN_SINIRI) {
                    embed.setFooter({ text: `İlk ${EMBED_ALAN_SINIRI} kayıt gösteriliyor (toplam ${kayitlar.length}).` });
                }
            }

            await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
        },
    },

    // ==================================================
    // /maas-listesi-ekle
    // ==================================================
    {
        adminOnly: true,
        data: new SlashCommandBuilder()
            .setName('maas-listesi-ekle')
            .setDescription('Maaş listesine kayıt ekler.')
            .addStringOption((o) =>
                o.setName('gorev').setDescription('Görev veya rütbe adı').setRequired(true).setMaxLength(100))
            .addIntegerOption((o) =>
                o.setName('miktar').setDescription('Maaş miktarı').setRequired(true).setMinValue(1))
            .addStringOption((o) =>
                o.setName('aciklama').setDescription('Açıklama').setMaxLength(500)),

        async execute(interaction) {
            const gorev = interaction.options.getString('gorev', true);
            const miktar = interaction.options.getInteger('miktar', true);
            const aciklama = interaction.options.getString('aciklama') ?? 'Belirtilmedi';

            if (miktar <= 0) {
                await interaction.reply({
                    content: '❌ Maaş miktarı sıfırdan büyük olmalıdır.',
                    flags: MessageFlags.Ephemeral,
                });
                return;
            }

            maas.ekle(gorev, miktar, aciklama);

            await interaction.reply({
                content: `✅ **${gorev}** maaş listesine eklendi!\nMaaş: **${sayiFormatla(miktar)} $**`,
                flags: MessageFlags.Ephemeral,
            });
        },
    },

    // ==================================================
    // /maas-listesi-kaldir
    // ==================================================
    {
        adminOnly: true,
        data: new SlashCommandBuilder()
            .setName('maas-listesi-kaldir')
            .setDescription('Maaş listesinden kayıt kaldırır.')
            .addStringOption((o) =>
                o.setName('gorev').setDescription('Silinecek görev veya rütbe adı').setRequired(true)),

        async execute(interaction) {
            const gorev = interaction.options.getString('gorev', true);
            const silindi = maas.kaldir(gorev);

            await interaction.reply({
                content: silindi
                    ? `✅ **${gorev}** maaş listesinden kaldırıldı.`
                    : '❌ Bu isimde maaş kaydı bulunamadı!',
                flags: MessageFlags.Ephemeral,
            });
        },
    },
];
