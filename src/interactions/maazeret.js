const { ModalBuilder, MessageFlags } = require('discord.js');
const config = require('../config');
const { maazeret } = require('../database');
const { BILDIRIMSIZ, gizli, kanalBul, yoneticiMi, formSatiri } = require('../lib/yardimcilar');
const P = require('../lib/maazeretPaneli');

const MAX_GUN = 3;

// ==================================================
// /maazeret-bildir  →  form (modal)
// ==================================================

function formAc(interaction) {
    const modal = new ModalBuilder()
        .setCustomId(P.FORM_ID)
        .setTitle('Maazeret Bildirimi')
        .addComponents(
            formSatiri('gun', `Kaç gün? (1-${MAX_GUN})`, { max: 1, placeholder: '1, 2 veya 3' }),
            formSatiri('aciklama', 'Açıklama', { paragraf: true, placeholder: 'Maazeret sebebini yaz...' }),
        );

    return interaction.showModal(modal);
}

async function bildirGonder(interaction) {
    const gun = Number(interaction.fields.getTextInputValue('gun').trim());
    const aciklama = interaction.fields.getTextInputValue('aciklama').trim();

    if (!Number.isInteger(gun) || gun < 1 || gun > MAX_GUN) {
        return gizli(interaction, `❌ Maazeret süresi 1 ile ${MAX_GUN} gün arasında olmalı.`);
    }

    if (!aciklama) {
        return gizli(interaction, '❌ Açıklama boş olamaz.');
    }

    const kanal = await kanalBul(interaction.client, config.kanallar.maazeret);

    if (!kanal?.isTextBased()) {
        return gizli(interaction, '❌ Maazeret kanalı bulunamadı, yetkililere haber ver.');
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
        return gizli(interaction, '❌ Maazeret iletilemedi, yetkililere haber ver.');
    }

    maazeret.olustur({ messageId: mesaj.id, userId: interaction.user.id, gun, aciklama });

    return gizli(
        interaction,
        `✅ Maazeretin yetkililere iletildi! (${gun} gün)\nSonuç DM olarak gelecek, DM'lerin açık olsun.`,
    );
}

// ==================================================
// Onayla / Reddet butonu  →  açıklama formu
// ==================================================

async function kararFormuAc(interaction, karar) {
    if (!yoneticiMi(interaction)) {
        return gizli(interaction, '❌ Maazeretleri sadece yöneticiler değerlendirebilir.');
    }

    const kayit = maazeret.getir(interaction.message.id);

    if (!kayit) return gizli(interaction, '❌ Bu maazeret kaydı bulunamadı.');
    if (kayit.durum !== 'bekliyor') return gizli(interaction, '❌ Bu maazeret zaten sonuçlandırılmış.');

    const onay = karar === 'onaylandi';

    const modal = new ModalBuilder()
        .setCustomId(`${P.KARAR_FORM_ONEK}${karar}:${interaction.message.id}`)
        .setTitle(onay ? 'Maazeret Onayı' : 'Maazeret Reddi')
        .addComponents(
            formSatiri('aciklama', 'Açıklama (kişiye DM olarak gider)', {
                paragraf: true,
                placeholder: onay ? 'Örn: Geçmiş olsun, onaylandı.' : 'Red sebebini yaz...',
            }),
        );

    return interaction.showModal(modal);
}

async function kararVer(interaction) {
    const [, , karar, messageId] = interaction.customId.split(':');

    if (!yoneticiMi(interaction)) {
        return gizli(interaction, '❌ Maazeretleri sadece yöneticiler değerlendirebilir.');
    }

    const kararAciklama = interaction.fields.getTextInputValue('aciklama').trim();

    const kaydedildi = maazeret.karar({
        messageId,
        durum: karar,
        kararVeren: interaction.user.id,
        kararAciklama,
    });

    if (!kaydedildi) return gizli(interaction, '❌ Bu maazeret zaten sonuçlandırılmış.');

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
