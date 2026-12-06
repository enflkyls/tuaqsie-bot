require('dotenv').config();

// NOT: Discord ID'leri JavaScript'te mutlaka STRING olmalı.
// Number olarak yazılırsa sayı çok büyük olduğu için bozulur.

module.exports = {
    token: process.env.DISCORD_TOKEN,

    kanallar: {
        gorevCagrisi: '1578496193544323184',
        yoklama: '1578471949607116871',
    },

    fotograf:
        'https://cdn.discordapp.com/attachments/1578448756452630649/1578477854847402057/c3851d463361b1cc625e06c32de212cd.webp',

    otomatikGorev: {
        aralikDakika: 25,     // Kaç dakikada bir çağrı atılacak
        kontrolSaniye: 60,    // Kaç saniyede bir kontrol edilecek
    },

    renkler: {
        koyuMavi: 0x206694,
        mavi: 0x3498db,
        altin: 0xf1c40f,
    },
};
