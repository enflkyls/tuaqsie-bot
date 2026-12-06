const { PermissionFlagsBits } = require('discord.js');

/** Saniyeyi "X saat Y dakika" formatına çevirir. */
function sureHesapla(saniye) {
    const saat = Math.floor(saniye / 3600);
    const dakika = Math.floor((saniye % 3600) / 60);
    return `${saat} saat ${dakika} dakika`;
}

/** Kanalı önce cache'ten, yoksa API'den bulur. Bulamazsa null döner. */
async function kanalBul(client, kanalId) {
    try {
        return client.channels.cache.get(kanalId) ?? (await client.channels.fetch(kanalId));
    } catch {
        return null;
    }
}

/** Mention listesini embed alanı sınırına (1024 karakter) sığdırır. */
function mentionListesi(idler, bosMesaj) {
    if (idler.length === 0) return bosMesaj;

    let metin = '';
    for (let i = 0; i < idler.length; i++) {
        const satir = `<@${idler[i]}>\n`;
        const kalan = idler.length - i;
        if (metin.length + satir.length > 1000) {
            return `${metin}... ve ${kalan} kişi daha`;
        }
        metin += satir;
    }
    return metin.trim();
}

function yoneticiMi(interaction) {
    return interaction.memberPermissions?.has(PermissionFlagsBits.Administrator) ?? false;
}

/** Sayıyı 1,000,000 formatında yazar. */
function sayiFormatla(sayi) {
    return sayi.toLocaleString('en-US');
}

/** Kullanıcı mesai rolüne sahip mi? */
function mesaiRolunde(interaction) {
    const roller = interaction.member?.roles;
    if (!roller) return false;
    const id = require('../config').roller.mesai;
    return Array.isArray(roller) ? roller.includes(id) : roller.cache.has(id);
}

module.exports = { mesaiRolunde, sureHesapla, kanalBul, mentionListesi, yoneticiMi, sayiFormatla };
