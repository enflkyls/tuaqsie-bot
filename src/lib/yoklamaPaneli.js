const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const config = require('../config');
const { mentionListesi } = require('./yardimcilar');

const BUTON = {
    katil: 'yoklama:katil',
    katilma: 'yoklama:katilma',
};

function yoklamaEmbed({ saat, mekan, katilanlar, katilmayanlar }) {
    return new EmbedBuilder()
        .setTitle('📋 TUAQSIE HOLDING • PERSONEL YOKLAMASI')
        .setDescription(
            'Tüm personelin dikkatine!\n\n' +
            '**📌 Gündem Maddeleri**\n' +
            '• Personel Yoklaması\n' +
            '• Mekan Ataması\n' +
            '• Günlük Rapor\n' +
            '• Toplantı\n\n' +
            '**📍 Toplantı Bilgileri**\n' +
            `Toplantı Saati: ${saat}\n` +
            `Toplantı Mekanı: ${mekan}\n\n` +
            'Katılım durumunuzu butonlardan belirtiniz.',
        )
        .setColor(config.renkler.mavi)
        .addFields(
            {
                name: `🟢 Katılıyorum (${katilanlar.length})`,
                value: mentionListesi(katilanlar, 'Henüz kimse katılmadı.'),
                inline: true,
            },
            {
                name: `🔴 Katılmıyorum (${katilmayanlar.length})`,
                value: mentionListesi(katilmayanlar, 'Henüz kimse yok.'),
                inline: true,
            },
        )
        .setTimestamp();
}

function yoklamaButonlari() {
    return new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId(BUTON.katil)
            .setLabel('Katılıyorum')
            .setEmoji('🟢')
            .setStyle(ButtonStyle.Success),
        new ButtonBuilder()
            .setCustomId(BUTON.katilma)
            .setLabel('Katılmıyorum')
            .setEmoji('🔴')
            .setStyle(ButtonStyle.Danger),
    );
}

module.exports = { BUTON, yoklamaEmbed, yoklamaButonlari };
