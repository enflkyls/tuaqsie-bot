require('dotenv').config();

// NOT: Discord ID'leri JavaScript'te mutlaka STRING olmalı.
// Number olarak yazılırsa sayı çok büyük olduğu için bozulur.

module.exports = {
    token: process.env.DISCORD_TOKEN,

    kanallar: {
        gorevCagrisi: process.env.GOREV_CAGRISI_KANAL_ID || '1578496193544323184',
        yoklama: process.env.YOKLAMA_KANAL_ID || '1578471949607116871',
        maazeret: process.env.MAAZERET_KANAL_ID || '1579106286631518268',
<<<<<<< HEAD
    },

    roller: {
        // Günlük rapor ve toplu DM (/dm-rol) bu role göre çalışır
        personel: process.env.PERSONEL_ROL_ID || '1578449471501508668',
=======
>>>>>>> 78edf61f6c03847c63e6353c899cae1f2ff7f058
    },

    fotograf:
        'https://cdn.discordapp.com/attachments/1578448756452630649/1578477854847402057/c3851d463361b1cc625e06c32de212cd.webp',

    renkler: {
        koyuMavi: 0x206694,
        mavi: 0x3498db,
        altin: 0xf1c40f,
        yesil: 0x2ecc71,
        kirmizi: 0xe74c3c,
    },
};
