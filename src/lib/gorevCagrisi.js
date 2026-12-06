const { EmbedBuilder } = require('discord.js');
const config = require('../config');
const { ayarlar } = require('../database');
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
            content: '@everyone',
            embeds: [gorevEmbed()],
            allowedMentions: { parse: ['everyone'] },
        });
        return true;
    } catch (hata) {
        console.error('Görev çağrısı hatası:', hata);
        return false;
    }
}

// ==================================================
// OTOMATİK GÖREV ÇAĞRISI
// Sadece /otomatik-baslat ile aktif olur.
// Her 25 dakikada bir gönderir, kendi kendine kapanmaz.
// ==================================================

let kontrolCalisiyor = false;

async function otomatikKontrol(client) {
    if (kontrolCalisiyor) return;
    kontrolCalisiyor = true;

    try {
        if (ayarlar.oku('otomatik_aktif', '0') !== '1') return;

        const sonGonderim = ayarlar.oku('son_gorev');
        if (!sonGonderim) return;

        const sonZaman = new Date(sonGonderim);
        if (Number.isNaN(sonZaman.getTime())) {
            console.error('Son görev zamanı okunamadı!');
            return;
        }

        const aralikMs = config.otomatikGorev.aralikDakika * 60 * 1000;
        if (Date.now() - sonZaman.getTime() < aralikMs) return;

        if (await gorevGonder(client)) {
            ayarlar.yaz('son_gorev', new Date().toISOString());
            console.log('Otomatik görev çağrısı gönderildi!');
        }
    } finally {
        kontrolCalisiyor = false;
    }
}

function otomatikGorevBaslat(client) {
    setInterval(() => otomatikKontrol(client), config.otomatikGorev.kontrolSaniye * 1000);
}

module.exports = { gorevEmbed, gorevGonder, otomatikGorevBaslat };
