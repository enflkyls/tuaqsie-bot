const { EmbedBuilder } = require('discord.js');
const config = require('../config');
const { sureHesapla } = require('./yardimcilar');

const unix = (tarih) => Math.floor(tarih.getTime() / 1000);

/** Kişiye giden "mesai başladı" DM'i */
function baslangicEmbed({ kanalAdi }) {
    return new EmbedBuilder()
        .setTitle('🟢 MESAİN BAŞLADI')
        .setDescription('Mesai kaydın başlatıldı. Mesai kanalında kaldığın sürece süren tutulacaktır.')
        .setColor(config.renkler.yesil)
        .addFields(
            { name: '🔊 Kanal', value: kanalAdi, inline: true },
            { name: '🕘 Başlangıç', value: `<t:${unix(new Date())}:t>`, inline: true },
        )
        .setFooter({ text: 'Tuaqsie Holding • Mesai Sistemi' })
        .setTimestamp();
}

/** Kişiye giden "mesai bitti" DM'i */
function bitisEmbed({ saniye, toplam }) {
    return new EmbedBuilder()
        .setTitle('🔴 MESAİN SONA ERDİ')
        .setDescription('Mesai kanalından ayrıldığın için mesain sonlandırıldı.')
        .setColor(config.renkler.kirmizi)
        .addFields(
            { name: '⏱️ Bu Mesai', value: sureHesapla(saniye), inline: true },
            { name: '📊 Toplam Mesai', value: sureHesapla(toplam), inline: true },
        )
        .setFooter({ text: 'Tuaqsie Holding • Mesai Sistemi' })
        .setTimestamp();
}

module.exports = { baslangicEmbed, bitisEmbed };
