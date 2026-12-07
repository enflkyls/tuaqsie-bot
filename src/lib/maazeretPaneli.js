const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const config = require('../config');

<<<<<<< HEAD
const ONEK = 'maazeret:';
const FORM_ID = `${ONEK}form`;
const KARAR_FORM_ONEK = `${ONEK}karar:`; // maazeret:karar:<onaylandi|reddedildi>:<mesajId>

const BUTON = {
    onayla: `${ONEK}onayla`,
    reddet: `${ONEK}reddet`,
=======
const FORM_ID = 'maazeret:form';
const KARAR_FORM_ONEK = 'maazeret:karar:'; // maazeret:karar:<onaylandi|reddedildi>:<mesajId>

const BUTON = {
    onayla: 'maazeret:onayla',
    reddet: 'maazeret:reddet',
>>>>>>> 78edf61f6c03847c63e6353c899cae1f2ff7f058
};

const DURUM = {
    bekliyor: { yazi: '⏳ Beklemede', renk: config.renkler.altin },
    onaylandi: { yazi: '✅ Onaylandı', renk: config.renkler.yesil },
    reddedildi: { yazi: '❌ Reddedildi', renk: config.renkler.kirmizi },
};

/** Kanala giden talep kartı. Karara bağlanınca aynı kart güncellenir. */
function maazeretEmbed(kayit) {
    const durum = DURUM[kayit.durum];

    const embed = new EmbedBuilder()
        .setTitle('📝 TUAQSIE HOLDING • MAAZERET TALEBİ')
        .setColor(durum.renk)
        .addFields(
            { name: '👤 Personel', value: `<@${kayit.user_id}>`, inline: true },
            { name: '📅 Süre', value: `${kayit.gun} gün`, inline: true },
            { name: '📌 Durum', value: durum.yazi, inline: true },
            { name: '📝 Açıklama', value: kayit.aciklama },
        )
        .setFooter({ text: 'Tuaqsie Holding • Maazeret Sistemi' })
        .setTimestamp(new Date(kayit.tarih));

    if (kayit.durum !== 'bekliyor') {
        embed.addFields(
            { name: '👮 Karar Veren', value: `<@${kayit.karar_veren}>`, inline: true },
            { name: '💬 Yetkili Açıklaması', value: kayit.karar_aciklama },
        );
    }

    return embed;
}

function kararButonlari(kapali = false) {
    return new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId(BUTON.onayla)
            .setLabel('Onayla')
            .setEmoji('✅')
            .setStyle(ButtonStyle.Success)
            .setDisabled(kapali),
        new ButtonBuilder()
            .setCustomId(BUTON.reddet)
            .setLabel('Reddet')
            .setEmoji('❌')
            .setStyle(ButtonStyle.Danger)
            .setDisabled(kapali),
    );
}

/** Karar sonrası kişiye giden DM. */
function maazeretDmEmbed(kayit) {
    const onay = kayit.durum === 'onaylandi';

    return new EmbedBuilder()
        .setTitle(onay ? '✅ MAAZERETİN ONAYLANDI' : '❌ MAAZERETİN REDDEDİLDİ')
        .setColor(onay ? config.renkler.yesil : config.renkler.kirmizi)
        .addFields(
            { name: '📅 Süre', value: `${kayit.gun} gün`, inline: true },
            { name: '📝 Senin Açıklaman', value: kayit.aciklama },
            { name: '💬 Yetkili Açıklaması', value: kayit.karar_aciklama },
        )
        .setFooter({ text: 'Tuaqsie Holding • Maazeret Sistemi' })
        .setTimestamp();
}

module.exports = {
<<<<<<< HEAD
    ONEK, FORM_ID, KARAR_FORM_ONEK, BUTON,
=======
    FORM_ID, KARAR_FORM_ONEK, BUTON,
>>>>>>> 78edf61f6c03847c63e6353c899cae1f2ff7f058
    maazeretEmbed, kararButonlari, maazeretDmEmbed,
};
