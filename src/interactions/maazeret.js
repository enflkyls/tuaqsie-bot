<<<<<<< HEAD
const { ModalBuilder, MessageFlags } = require('discord.js');
const config = require('../config');
const { maazeret } = require('../database');
const { BILDIRIMSIZ, gizli, kanalBul, yoneticiMi, formSatiri } = require('../lib/yardimcilar');
const P = require('../lib/maazeretPaneli');

const MAX_GUN = 3;

=======
const {
    ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder, MessageFlags,
} = require('discord.js');
const config = require('../config');
const { maazeret } = require('../database');
const { kanalBul, yoneticiMi } = require('../lib/yardimcilar');
const P = require('../lib/maazeretPaneli');

const BILDIRIMSIZ = { parse: [] };
const MAX_GUN = 3;

const yanit = (interaction, content) =>
    interaction.reply({ content, flags: MessageFlags.Ephemeral });

function satir(customId, label, style, extra = {}) {
    return new ActionRowBuilder().addComponents(
        new TextInputBuilder()
            .setCustomId(customId)
            .setLabel(label)
            .setStyle(style)
            .setRequired(true)
            .setMaxLength(extra.max ?? 1000)
            .setPlaceholder(extra.placeholder ?? ''),
    );
}

>>>>>>> 78edf61f6c03847c63e6353c899cae1f2ff7f058
// ==================================================
// /maazeret-bildir  →  form (modal)
// ==================================================

<<<<<<< HEAD
function formAc(interaction) {
=======
function bildirFormuAc(interaction) {
>>>>>>> 78edf61f6c03847c63e6353c899cae1f2ff7f058
    const modal = new ModalBuilder()
        .setCustomId(P.FORM_ID)
        .setTitle('Maazeret Bildirimi')
        .addComponents(
<<<<<<< HEAD
            formSatiri('gun', `Kaç gün? (1-${MAX_GUN})`, { max: 1, placeholder: '1, 2 veya 3' }),
            formSatiri('aciklama', 'Açıklama', { paragraf: true, placeholder: 'Maazeret sebebini yaz...' }),
=======
            satir('gun', `Kaç gün? (1-${MAX_GUN})`, TextInputStyle.Short, { max: 1, placeholder: '1, 2 veya 3' }),
            satir('aciklama', 'Açıklama', TextInputStyle.Paragraph, { placeholder: 'Maazeret sebebini yaz...' }),
>>>>>>> 78edf61f6c03847c63e6353c899cae1f2ff7f058
        );

    return interaction.showModal(modal);
}

async function bildirGonder(interaction) {
    const gun = Number(interaction.fields.getTextInputValue('gun').trim());
    const aciklama = interaction.fields.getTextInputValue('aciklama').trim();

    if (!Number.isInteger(gun) || gun < 1 || gun > MAX_GUN) {
<<<<<<< HEAD
        return gizli(interaction, `❌ Maazeret süresi 1 ile ${MAX_GUN} gün arasında olmalı.`);
    }

    if (!aciklama) {
        return gizli(interaction, '❌ Açıklama boş olamaz.');
=======
        return yanit(interaction, `❌ Maazeret süresi 1 ile ${MAX_GUN} gün arasında olmalı.`);
    }

    if (!aciklama) {
        return yanit(interaction, '❌ Açıklama boş olamaz.');
>>>>>>> 78edf61f6c03847c63e6353c899cae1f2ff7f058
    }

    const kanal = await kanalBul(interaction.client, config.kanallar.maazeret);

    if (!kanal?.isTextBased()) {
<<<<<<< HEAD
        return gizli(interaction, '❌ Maazeret kanalı bulunamadı, yetkililere haber ver.');
=======
        return yanit(interaction, '❌ Maazeret kanalı bulunamadı, yetkililere haber ver.');
>>>>>>> 78edf61f6c03847c63e6353c899cae1f2ff7f058
    }

    const kayit = {
        user_id: interaction.user.id,
        gun,
        aciklama,
        durum: 'bekliyor',
        tarih: new Date().toISOString(),
    };

    let mesaj;
    try {
        mesaj = await kanal.send({
            embeds: [P.maazeretEmbed(kayit)],
            components: [P.kararButonlari()],
            allowedMentions: BILDIRIMSIZ,
        });
    } catch (hata) {
        console.error('Maazeret gönderilemedi:', hata);
<<<<<<< HEAD
        return gizli(interaction, '❌ Maazeret iletilemedi, yetkililere haber ver.');
=======
        return yanit(interaction, '❌ Maazeret iletilemedi, yetkililere haber ver.');
>>>>>>> 78edf61f6c03847c63e6353c899cae1f2ff7f058
    }

    maazeret.olustur({ messageId: mesaj.id, userId: interaction.user.id, gun, aciklama });

<<<<<<< HEAD
    return gizli(
        interaction,
        `✅ Maazeretin yetkililere iletildi! (${gun} gün)\nSonuç DM olarak gelecek, DM'lerin açık olsun.`,
    );
=======
    return yanit(interaction, `✅ Maazeretin yetkililere iletildi! (${gun} gün)\nSonuç DM olarak gelecek, DM'lerin açık olsun.`);
>>>>>>> 78edf61f6c03847c63e6353c899cae1f2ff7f058
}

// ==================================================
// Onayla / Reddet butonu  →  açıklama formu
// ==================================================

async function kararFormuAc(interaction, karar) {
    if (!yoneticiMi(interaction)) {
<<<<<<< HEAD
        return gizli(interaction, '❌ Maazeretleri sadece yöneticiler değerlendirebilir.');
=======
        return yanit(interaction, '❌ Maazeretleri sadece yöneticiler değerlendirebilir.');
>>>>>>> 78edf61f6c03847c63e6353c899cae1f2ff7f058
    }

    const kayit = maazeret.getir(interaction.message.id);

<<<<<<< HEAD
    if (!kayit) return gizli(interaction, '❌ Bu maazeret kaydı bulunamadı.');
    if (kayit.durum !== 'bekliyor') return gizli(interaction, '❌ Bu maazeret zaten sonuçlandırılmış.');
=======
    if (!kayit) return yanit(interaction, '❌ Bu maazeret kaydı bulunamadı.');
    if (kayit.durum !== 'bekliyor') return yanit(interaction, '❌ Bu maazeret zaten sonuçlandırılmış.');
>>>>>>> 78edf61f6c03847c63e6353c899cae1f2ff7f058

    const onay = karar === 'onaylandi';

    const modal = new ModalBuilder()
        .setCustomId(`${P.KARAR_FORM_ONEK}${karar}:${interaction.message.id}`)
        .setTitle(onay ? 'Maazeret Onayı' : 'Maazeret Reddi')
        .addComponents(
<<<<<<< HEAD
            formSatiri('aciklama', 'Açıklama (kişiye DM olarak gider)', {
                paragraf: true,
=======
            satir('aciklama', 'Açıklama (kişiye DM olarak gider)', TextInputStyle.Paragraph, {
>>>>>>> 78edf61f6c03847c63e6353c899cae1f2ff7f058
                placeholder: onay ? 'Örn: Geçmiş olsun, onaylandı.' : 'Red sebebini yaz...',
            }),
        );

    return interaction.showModal(modal);
}

async function kararVer(interaction) {
    const [, , karar, messageId] = interaction.customId.split(':');

    if (!yoneticiMi(interaction)) {
<<<<<<< HEAD
        return gizli(interaction, '❌ Maazeretleri sadece yöneticiler değerlendirebilir.');
=======
        return yanit(interaction, '❌ Maazeretleri sadece yöneticiler değerlendirebilir.');
>>>>>>> 78edf61f6c03847c63e6353c899cae1f2ff7f058
    }

    const kararAciklama = interaction.fields.getTextInputValue('aciklama').trim();

    const kaydedildi = maazeret.karar({
        messageId,
        durum: karar,
        kararVeren: interaction.user.id,
        kararAciklama,
    });

<<<<<<< HEAD
    if (!kaydedildi) return gizli(interaction, '❌ Bu maazeret zaten sonuçlandırılmış.');
=======
    if (!kaydedildi) return yanit(interaction, '❌ Bu maazeret zaten sonuçlandırılmış.');
>>>>>>> 78edf61f6c03847c63e6353c899cae1f2ff7f058

    const kayit = maazeret.getir(messageId);

    // Karttaki durumu güncelle, butonları kapat
    await interaction.update({
        embeds: [P.maazeretEmbed(kayit)],
        components: [P.kararButonlari(true)],
        allowedMentions: BILDIRIMSIZ,
    });

    // Kişiye DM
    try {
        const kisi = await interaction.client.users.fetch(kayit.user_id);
        await kisi.send({ embeds: [P.maazeretDmEmbed(kayit)] });
    } catch {
        await interaction.followUp({
            content: `⚠️ Karar kaydedildi ama <@${kayit.user_id}> kişisinin DM'si kapalı olduğu için mesaj gönderilemedi.`,
            flags: MessageFlags.Ephemeral,
            allowedMentions: BILDIRIMSIZ,
        });
    }
}

<<<<<<< HEAD
module.exports = {
    formAc,

    butonlar: {
        [P.BUTON.onayla]: (interaction) => kararFormuAc(interaction, 'onaylandi'),
        [P.BUTON.reddet]: (interaction) => kararFormuAc(interaction, 'reddedildi'),
    },

    modalOnek: P.ONEK,
    modalIsle(interaction) {
        if (interaction.customId === P.FORM_ID) return bildirGonder(interaction);
        if (interaction.customId.startsWith(P.KARAR_FORM_ONEK)) return kararVer(interaction);
    },
};
=======
// ==================================================
// Modal yönlendirici
// ==================================================

async function modalIsle(interaction) {
    if (interaction.customId === P.FORM_ID) return bildirGonder(interaction);
    if (interaction.customId.startsWith(P.KARAR_FORM_ONEK)) return kararVer(interaction);
}

module.exports = { bildirFormuAc, kararFormuAc, modalIsle };
>>>>>>> 78edf61f6c03847c63e6353c899cae1f2ff7f058
