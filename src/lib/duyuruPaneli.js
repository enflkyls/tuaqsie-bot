const { EmbedBuilder } = require('discord.js');

/** Duyuru kenar renkleri: anahtar -> görünen ad ve renk kodu */
const RENKLER = {
    mavi: { ad: 'Mavi', renk: 0x3498db },
    koyumavi: { ad: 'Koyu Mavi', renk: 0x206694 },
    kirmizi: { ad: 'Kırmızı', renk: 0xe74c3c },
    yesil: { ad: 'Yeşil', renk: 0x2ecc71 },
    sari: { ad: 'Sarı', renk: 0xf1c40f },
    turuncu: { ad: 'Turuncu', renk: 0xe67e22 },
    mor: { ad: 'Mor', renk: 0x9b59b6 },
    pembe: { ad: 'Pembe', renk: 0xe91e63 },
    siyah: { ad: 'Siyah', renk: 0x23272a },
    beyaz: { ad: 'Beyaz', renk: 0xffffff },
};

const VARSAYILAN_RENK = 'mavi';

/** İçerik markdown olarak yazılır: **kalın**, *italik*, > alıntı, - liste, [yazı](link) */
function duyuruEmbed({ baslik, icerik, renk }) {
    return new EmbedBuilder()
        .setTitle(`📢 ${baslik || 'DUYURU'}`)
        .setDescription(icerik)
        .setColor((RENKLER[renk] ?? RENKLER[VARSAYILAN_RENK]).renk)
        .setFooter({ text: 'Tuaqsie Holding • Resmî Duyuru' })
        .setTimestamp();
}

module.exports = { RENKLER, duyuruEmbed };
