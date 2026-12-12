const { ModalBuilder, PermissionFlagsBits } = require('discord.js');
const { gizli, kanalBul, yoneticiMi, formSatiri } = require('../lib/yardimcilar');
const { RENKLER, duyuruEmbed } = require('../lib/duyuruPaneli');

const ONEK = 'duyuru:';

// ==================================================
// /duyuru  →  form (modal)
// Seçilen renk, @everyone tercihi ve kanal, formun customId'sinde taşınır:
//   duyuru:<renk>:<everyone 0|1>:<kanalId>
// ==================================================

function formAc(interaction) {
    const renk = interaction.options.getString('renk') ?? 'mavi';
    const everyone = interaction.options.getString('everyone') === 'evet' ? 1 : 0;
    const kanalId = interaction.options.getChannel('kanal')?.id ?? interaction.channelId;

    const modal = new ModalBuilder()
        .setCustomId(`${ONEK}${renk}:${everyone}:${kanalId}`)
        .setTitle('Duyuru Hazırla')
        .addComponents(
            formSatiri('baslik', 'Başlık (boş bırakılırsa "DUYURU")', {
                zorunlu: false,
                max: 100,
                placeholder: 'Örnek: Toplantı Duyurusu',
            }),
            formSatiri('icerik', 'Duyuru Metni (Markdown)', {
                paragraf: true,
                max: 4000,
                placeholder: '**kalın**  *italik*  > alıntı  - liste  [yazı](link)',
            }),
        );

    return interaction.showModal(modal);
}

// ==================================================
// Form gönderilince  →  duyuruyu kanala at
// ==================================================

async function duyuruGonder(interaction) {
    if (!yoneticiMi(interaction)) {
        return gizli(interaction, '❌ Duyuru göndermek için yönetici olmalısın.');
    }

    const [, renk, everyone, kanalId] = interaction.customId.split(':');
    const baslik = interaction.fields.getTextInputValue('baslik').trim();
    const icerik = interaction.fields.getTextInputValue('icerik').trim();
    const etiketle = everyone === '1';

    if (!icerik) return gizli(interaction, '❌ Duyuru metni boş olamaz.');

    const kanal = await kanalBul(interaction.client, kanalId);

    if (!kanal?.isTextBased()) {
        return gizli(interaction, '❌ Duyuru kanalı bulunamadı.');
    }

    try {
        await kanal.send({
            content: etiketle ? '@everyone' : undefined,
            embeds: [duyuruEmbed({ baslik, icerik, renk })],
            // Sadece "Evet" seçildiyse etiket atılır, metin içindeki @everyone yazıları etkisiz kalır
            allowedMentions: { parse: etiketle ? ['everyone'] : [] },
        });
    } catch (hata) {
        console.error('Duyuru gönderilemedi:', hata);
        return gizli(interaction, `❌ Duyuru gönderilemedi. Botun ${kanal} kanalına yazma yetkisi olmayabilir.`);
    }

    // Bot yetkisi yoksa @everyone sessizce çalışmaz, bunu yöneticiye söyle
    const etiketYetkisi = kanal.permissionsFor?.(interaction.client.user)
        ?.has(PermissionFlagsBits.MentionEveryone);

    const uyari = etiketle && !etiketYetkisi
        ? '\n⚠️ Botun "@everyone ve @here\'ı etiketle" yetkisi yok, etiket atılmamış olabilir.'
        : '';

    return gizli(interaction, `✅ Duyuru ${kanal} kanalına gönderildi!${uyari}`);
}

module.exports = {
    formAc,

    modalOnek: ONEK,
    modalIsle(interaction) {
        return duyuruGonder(interaction);
    },
};
