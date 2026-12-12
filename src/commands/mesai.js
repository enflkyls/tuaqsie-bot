const { SlashCommandBuilder, EmbedBuilder, ChannelType } = require('discord.js');
const config = require('../config');
const { mesai } = require('../database');
const { BILDIRIMSIZ, gizli, sureHesapla } = require('../lib/yardimcilar');

const KATEGORI = '⏱️ MESAİ SİSTEMİ';
const LISTE_SINIRI = 40;
const SES_KANALLARI = [ChannelType.GuildVoice, ChannelType.GuildStageVoice];

const kanalSecenegi = (o, aciklama) =>
    o.setName('kanal').setDescription(aciklama).setRequired(true).addChannelTypes(...SES_KANALLARI);

module.exports = [
    // ==================================================
    // /mesai-kanal-ekle
    // ==================================================
    {
        kategori: KATEGORI,
        adminOnly: true,
        data: new SlashCommandBuilder()
            .setName('mesai-kanal-ekle')
            .setDescription(`Mesai sayılacak ses kanalı ekler (en fazla ${mesai.MAX_KANAL}).`)
            .addChannelOption((o) => kanalSecenegi(o, 'Mesai kanalı olacak ses kanalı')),

        async execute(interaction) {
            const kanal = interaction.options.getChannel('kanal', true);

            const mesajlar = {
                eklendi: `✅ ${kanal} mesai kanalı olarak eklendi. Bu kanala giren personelin mesaisi başlar.`,
                var: `❌ ${kanal} zaten mesai kanalı.`,
                dolu: `❌ En fazla ${mesai.MAX_KANAL} mesai kanalı olabilir. Önce \`/mesai-kanal-kaldir\` ile birini kaldır.`,
            };

            await interaction.reply({
                content: mesajlar[mesai.kanalEkle(kanal.id)],
                allowedMentions: BILDIRIMSIZ,
            });
        },
    },

    // ==================================================
    // /mesai-kanal-kaldir
    // ==================================================
    {
        kategori: KATEGORI,
        adminOnly: true,
        data: new SlashCommandBuilder()
            .setName('mesai-kanal-kaldir')
            .setDescription('Mesai kanalı listesinden bir kanalı çıkarır.')
            .addChannelOption((o) => kanalSecenegi(o, 'Çıkarılacak mesai kanalı')),

        async execute(interaction) {
            const kanal = interaction.options.getChannel('kanal', true);

            if (!mesai.kanalKaldir(kanal.id)) {
                await interaction.reply({ content: `❌ ${kanal} zaten mesai kanalı değil.`, allowedMentions: BILDIRIMSIZ });
                return;
            }

            // Kanaldaki herkesin mesaisi bu anda kapatılır
            const kapanan = mesai.aktifler().filter((k) => k.kanal_id === kanal.id);
            kapanan.forEach((k) => mesai.bitir(k.user_id));

            await interaction.reply({
                content:
                    `✅ ${kanal} mesai kanallarından kaldırıldı.` +
                    (kapanan.length ? `\n${kapanan.length} kişinin aktif mesaisi sonlandırıldı.` : ''),
                allowedMentions: BILDIRIMSIZ,
            });
        },
    },

    // ==================================================
    // /mesai-kanallari
    // ==================================================
    {
        kategori: KATEGORI,
        adminOnly: true,
        data: new SlashCommandBuilder()
            .setName('mesai-kanallari')
            .setDescription('Ayarlı mesai kanallarını gösterir.'),

        async execute(interaction) {
            const kanallar = mesai.kanallar();

            await interaction.reply({
                content: kanallar.length
                    ? `⏱️ **Mesai kanalları (${kanallar.length}/${mesai.MAX_KANAL}):**\n${kanallar.map((id) => `• <#${id}>`).join('\n')}`
                    : '❌ Henüz mesai kanalı ayarlanmamış. `/mesai-kanal-ekle` ile ekleyebilirsin.',
                allowedMentions: BILDIRIMSIZ,
            });
        },
    },

    // ==================================================
    // /mesai-istatistik  →  herkese açık liste
    // ==================================================
    {
        kategori: KATEGORI,
        data: new SlashCommandBuilder()
            .setName('mesai-istatistik')
            .setDescription('Personelin toplam mesai sürelerini listeler.'),

        async execute(interaction) {
            const liste = mesai.liste();

            const embed = new EmbedBuilder()
                .setTitle('📊 TUAQSIE HOLDING • MESAİ İSTATİSTİĞİ')
                .setColor(config.renkler.koyuMavi)
                .setTimestamp();

            if (liste.length === 0) {
                embed.setDescription('Henüz kayıtlı mesai bulunmuyor.');
            } else {
                const satirlar = liste.slice(0, LISTE_SINIRI).map((k, i) =>
                    `**${i + 1}.** <@${k.userId}> • ${sureHesapla(k.toplam)} • ${k.aktif ? '🟢 Mesaide' : '🔴 Dışarıda'}`);

                if (liste.length > LISTE_SINIRI) {
                    satirlar.push(`... ve ${liste.length - LISTE_SINIRI} kişi daha`);
                }

                embed
                    .setDescription(satirlar.join('\n'))
                    .setFooter({ text: `Toplam ${liste.length} personel` });
            }

            await interaction.reply({ embeds: [embed], allowedMentions: BILDIRIMSIZ });
        },
    },
];
