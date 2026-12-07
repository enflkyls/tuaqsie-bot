const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const config = require('../config');
const { maas } = require('../database');
const { BILDIRIMSIZ, sayiFormatla } = require('../lib/yardimcilar');

const KATEGORI = '💰 MAAŞ SİSTEMİ';
const LISTE_SINIRI = 40;

const tarihYaz = (iso) => `<t:${Math.floor(new Date(iso).getTime() / 1000)}:D>`;

const kullaniciSecenegi = (o, aciklama) =>
    o.setName('kullanici').setDescription(aciklama).setRequired(true);

module.exports = [
    // ==================================================
    // /maas-listesi  →  <@kişi> • Rütbe • Maaş
    // ==================================================
    {
        kategori: KATEGORI,
        adminOnly: true,
        data: new SlashCommandBuilder()
            .setName('maas-listesi')
            .setDescription('Maaş alan personelin listesini gösterir.'),

        async execute(interaction) {
            const kayitlar = maas.listele();

            const embed = new EmbedBuilder()
                .setTitle('💰 TUAQSIE HOLDING • MAAŞ LİSTESİ')
                .setColor(config.renkler.altin);

            if (kayitlar.length === 0) {
                embed.setDescription('Henüz maaş listesine kimse eklenmemiş.');
            } else {
                const satirlar = kayitlar
                    .slice(0, LISTE_SINIRI)
                    .map((k) => `<@${k.user_id}> • **${k.rutbe}** • ${sayiFormatla(k.miktar)} $`);

                if (kayitlar.length > LISTE_SINIRI) {
                    satirlar.push(`... ve ${kayitlar.length - LISTE_SINIRI} kişi daha`);
                }

                embed
                    .setDescription(satirlar.join('\n'))
                    .setFooter({ text: `Toplam ${kayitlar.length} personel • Detay için /maas-bilgi` });
            }

            await interaction.reply({ embeds: [embed], allowedMentions: BILDIRIMSIZ });
        },
    },

    // ==================================================
    // /maas-bilgi  →  seçilen kişinin detaylı maaş kartı
    // ==================================================
    {
        kategori: KATEGORI,
        adminOnly: true,
        data: new SlashCommandBuilder()
            .setName('maas-bilgi')
            .setDescription('Seçilen personelin maaş detaylarını gösterir.')
            .addUserOption((o) => kullaniciSecenegi(o, 'Personel')),

        async execute(interaction) {
            const kullanici = interaction.options.getUser('kullanici', true);
            const kayit = maas.getir(kullanici.id);

            if (!kayit) {
                await interaction.reply({
                    content: `❌ ${kullanici} maaş listesinde yok.`,
                    allowedMentions: BILDIRIMSIZ,
                });
                return;
            }

            const embed = new EmbedBuilder()
                .setTitle('💼 PERSONEL MAAŞ DETAYI')
                .setColor(config.renkler.altin)
                .setThumbnail(kullanici.displayAvatarURL())
                .addFields(
                    { name: '👤 Personel', value: `${kullanici}`, inline: true },
                    { name: '🏷️ Rütbe', value: kayit.rutbe, inline: true },
                    { name: '💵 Maaş', value: `${sayiFormatla(kayit.miktar)} $`, inline: true },
                    { name: '📝 Açıklama', value: kayit.aciklama || 'Belirtilmedi' },
                    { name: '✍️ Kaydeden', value: kayit.ekleyen ? `<@${kayit.ekleyen}>` : 'Bilinmiyor', inline: true },
                    { name: '📅 Son Güncelleme', value: tarihYaz(kayit.tarih), inline: true },
                )
                .setFooter({ text: 'Tuaqsie Holding • Maaş Sistemi' });

            await interaction.reply({ embeds: [embed], allowedMentions: BILDIRIMSIZ });
        },
    },

    // ==================================================
    // /maas-ekle  (kişi zaten varsa günceller)
    // ==================================================
    {
        kategori: KATEGORI,
        adminOnly: true,
        data: new SlashCommandBuilder()
            .setName('maas-ekle')
            .setDescription('Personeli maaş listesine ekler (varsa günceller).')
            .addUserOption((o) => kullaniciSecenegi(o, 'Maaş alacak personel'))
            .addStringOption((o) =>
                o.setName('rutbe').setDescription('Rütbesi').setRequired(true).setMaxLength(100))
            .addIntegerOption((o) =>
                o.setName('miktar').setDescription('Maaş miktarı').setRequired(true).setMinValue(1))
            .addStringOption((o) =>
                o.setName('aciklama').setDescription('Açıklama').setMaxLength(500)),

        async execute(interaction) {
            const kullanici = interaction.options.getUser('kullanici', true);
            const rutbe = interaction.options.getString('rutbe', true);
            const miktar = interaction.options.getInteger('miktar', true);
            const aciklama = interaction.options.getString('aciklama') ?? 'Belirtilmedi';

            const guncelleme = Boolean(maas.getir(kullanici.id));

            maas.ekle({ userId: kullanici.id, rutbe, miktar, aciklama, ekleyen: interaction.user.id });

            await interaction.reply({
                content:
                    `✅ ${kullanici} maaş listesine ${guncelleme ? 'güncellendi' : 'eklendi'}!\n` +
                    `Rütbe: **${rutbe}** • Maaş: **${sayiFormatla(miktar)} $**`,
                allowedMentions: BILDIRIMSIZ,
            });
        },
    },

    // ==================================================
    // /maas-kaldir
    // ==================================================
    {
        kategori: KATEGORI,
        adminOnly: true,
        data: new SlashCommandBuilder()
            .setName('maas-kaldir')
            .setDescription('Personeli maaş listesinden çıkarır.')
            .addUserOption((o) => kullaniciSecenegi(o, 'Çıkarılacak personel')),

        async execute(interaction) {
            const kullanici = interaction.options.getUser('kullanici', true);

            await interaction.reply({
                content: maas.kaldir(kullanici.id)
                    ? `✅ ${kullanici} maaş listesinden kaldırıldı.`
                    : `❌ ${kullanici} zaten maaş listesinde yok.`,
                allowedMentions: BILDIRIMSIZ,
            });
        },
    },
];
