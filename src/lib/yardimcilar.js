const {
    PermissionFlagsBits, MessageFlags, ActionRowBuilder, TextInputBuilder, TextInputStyle,
} = require('discord.js');
const config = require('../config');

/** Mesajdaki etiketler görünür ama kimseye bildirim gitmez. */
const BILDIRIMSIZ = { parse: [] };

/** Sadece komutu kullanana görünen kısa cevap. */
function gizli(interaction, content) {
    return interaction.reply({ content, flags: MessageFlags.Ephemeral });
}

/** Saniyeyi "X saat Y dakika" formatına çevirir. */
function sureHesapla(saniye) {
    const saat = Math.floor(saniye / 3600);
    const dakika = Math.floor((saniye % 3600) / 60);
    return `${saat} saat ${dakika} dakika`;
}

/** Sayıyı 1,000,000 formatında yazar. */
function sayiFormatla(sayi) {
    return sayi.toLocaleString('en-US');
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
        if (metin.length + satir.length > 1000) {
            return `${metin}... ve ${idler.length - i} kişi daha`;
        }
        metin += satir;
    }
    return metin.trim();
}

function yoneticiMi(interaction) {
    return interaction.memberPermissions?.has(PermissionFlagsBits.Administrator) ?? false;
}

/** Kullanıcı personel rolüne sahip mi? */
function personelMi(interaction) {
    const roller = interaction.member?.roles;
    if (!roller) return false;

    const id = config.roller.personel;
    return Array.isArray(roller) ? roller.includes(id) : roller.cache.has(id);
}

/** Form (modal) içinde bir alan satırı oluşturur. */
function formSatiri(customId, label, { paragraf = false, zorunlu = true, max = 1000, placeholder } = {}) {
    const alan = new TextInputBuilder()
        .setCustomId(customId)
        .setLabel(label)
        .setStyle(paragraf ? TextInputStyle.Paragraph : TextInputStyle.Short)
        .setRequired(zorunlu)
        .setMaxLength(max);

    if (placeholder) alan.setPlaceholder(placeholder);

    return new ActionRowBuilder().addComponents(alan);
}

module.exports = {
    BILDIRIMSIZ, gizli, sureHesapla, sayiFormatla, kanalBul,
    mentionListesi, yoneticiMi, personelMi, formSatiri,
};