const { EmbedBuilder } = require('discord.js');
const config = require('../config');
const { kanalBul } = require('./yardimcilar');

// ==================================================
// GÖREV ÇAĞRISI EMBED
// ==================================================

function gorevEmbed() {
    return new EmbedBuilder()
        .setTitle('🏢 TUAQSIE HOLDING • GÖREV ÇAĞRISI')
        .setDescription(
            '**Mekanlar seni bekliyor!**\n\n' +
            'Tuaqsie Holding personellerinin dikkatine!\n\n' +
            'Görev yerlerinizde hazır bulunmanız ve ' +
            'kurum sorumluluklarınızı yerine getirmeniz ' +
            'beklenmektedir.\n\n' +
            '🚨 **Tuaqsie Holding seni bekliyor!**\n\n' +
            'Görev yerini al, ekibine katıl ve ' +
            'sorumluluğunu yerine getir!\n\n' +
            '**Birlikte daha güçlü, birlikte daha ileri!**',
        )
        .setColor(config.renkler.koyuMavi)
        .addFields({
            name: '📍 GÖREV BİLGİLERİ',
            value:
                '• Kurum: Tuaqsie Holding\n' +
                '• Çağrı: Personel Katılımı\n' +
                '• Durum: Görev Çağrısı\n' +
                '• Katılım: Tüm personellere açık',
        })
        .setImage(config.fotograf)
        .setFooter({ text: 'Tuaqsie Holding • Yönetim Sistemi' })
        .setTimestamp();
}

// ==================================================
// GÖREV ÇAĞRISI GÖNDERME
// ==================================================

/** @returns {Promise<boolean>} */
async function gorevGonder(client) {
    const kanal = await kanalBul(client, config.kanallar.gorevCagrisi);

    if (!kanal?.isTextBased()) {
        console.error('Görev çağrısı kanalı bulunamadı!');
        return false;
    }

    try {
        await kanal.send({
            embeds: [gorevEmbed()],
        });
        return true;
    } catch (hata) {
        console.error('Görev çağrısı hatası:', hata);
        return false;
    }
}

module.exports = { gorevEmbed, gorevGonder };
