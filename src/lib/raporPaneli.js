const { EmbedBuilder } = require('discord.js');
const config = require('../config');
const { sureHesapla, sayiFormatla } = require('./yardimcilar');

/** "9.30", "09:30", "9:30" gibi girişleri "09:30" haline getirir. Geçersizse null. */
function saatDuzenle(metin) {
    const eslesme = /^([01]?\d|2[0-3])[:.]([0-5]\d)$/.exec(metin.trim());
    if (!eslesme) return null;
    return `${eslesme[1].padStart(2, '0')}:${eslesme[2]}`;
}

/** "1.250.000 $" gibi girişleri sayıya çevirir. Geçersizse null. */
function kazancDuzenle(metin) {
    const temiz = metin.replace(/[\s.,$]/g, '');
    return /^\d{1,12}$/.test(temiz) ? Number(temiz) : null;
}

/** Bitiş başlangıçtan küçükse gece yarısını geçen vardiya kabul edilir. */
function calismaSuresi(baslangic, bitis) {
    const dakika = ([s, d]) => Number(s) * 60 + Number(d);
    let fark = dakika(bitis.split(':')) - dakika(baslangic.split(':'));
    if (fark <= 0) fark += 24 * 60;
    return sureHesapla(fark * 60);
}

function raporEmbed({ kullanici, isletme, baslangic, bitis, kazanc, bilgi }) {
    return new EmbedBuilder()
        .setTitle('📑 TUAQSIE HOLDING • GÜNLÜK FAALİYET RAPORU')
        .setColor(config.renkler.koyuMavi)
        .setThumbnail(kullanici.displayAvatarURL())
        .addFields(
            { name: '👤 Raporu Sunan Personel', value: `${kullanici}`, inline: true },
            { name: '🏢 İşletme Adı', value: isletme, inline: true },
            { name: '​', value: '​', inline: true },
            { name: '🕘 Mesai Başlangıç Saati', value: baslangic, inline: true },
            { name: '🕔 Mesai Bitiş Saati', value: bitis, inline: true },
            { name: '⏱️ Toplam Çalışma Süresi', value: calismaSuresi(baslangic, bitis), inline: true },
            { name: '💰 Günlük Kazanç', value: `${sayiFormatla(kazanc)} $` },
            { name: '📋 İşletme Faaliyet Bilgisi', value: bilgi },
        )
        .setFooter({ text: 'Tuaqsie Holding • Resmî Rapor Sistemi' })
        .setTimestamp();
}

module.exports = { saatDuzenle, kazancDuzenle, raporEmbed };
