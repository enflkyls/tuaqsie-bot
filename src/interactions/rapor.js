const { ModalBuilder } = require('discord.js');
const { rapor } = require('../database');
const { BILDIRIMSIZ, gizli, formSatiri, personelMi } = require('../lib/yardimcilar');
const { saatDuzenle, kazancDuzenle, raporEmbed } = require('../lib/raporPaneli');

const ONEK = 'rapor:';
const FORM_ID = `${ONEK}gunluk`;

// ==================================================
// /gunluk-rapor  →  form (modal)
// ==================================================

function formAc(interaction) {
    if (!personelMi(interaction)) {
        return gizli(interaction, '❌ Günlük rapor sistemini sadece yetkili rol kullanabilir.');
    }

    const modal = new ModalBuilder()
        .setCustomId(FORM_ID)
        .setTitle('Günlük Faaliyet Raporu')
        .addComponents(
            formSatiri('isletme', 'İşletme Adı', { max: 100, placeholder: 'Görev yaptığınız işletmenin adı' }),
            formSatiri('baslangic', 'Mesai Başlangıç Saati', { max: 5, placeholder: 'Örnek: 14:00' }),
            formSatiri('bitis', 'Mesai Bitiş Saati', { max: 5, placeholder: 'Örnek: 20:30' }),
            formSatiri('kazanc', 'Günlük Kazanç ($)', { max: 15, placeholder: 'Örnek: 25000' }),
            formSatiri('bilgi', 'İşletme Faaliyet Bilgisi', {
                paragraf: true,
                placeholder: 'Gün içerisinde gerçekleştirilen faaliyetleri ve işletmeye dair bilgileri belirtiniz.',
            }),
        );

    return interaction.showModal(modal);
}

// ==================================================
// Form gönderilince  →  raporu kanala yayınla
// ==================================================

async function raporGonder(interaction) {
    const alan = (ad) => interaction.fields.getTextInputValue(ad).trim();

    const isletme = alan('isletme');
    const bilgi = alan('bilgi');
    const baslangic = saatDuzenle(alan('baslangic'));
    const bitis = saatDuzenle(alan('bitis'));
    const kazanc = kazancDuzenle(alan('kazanc'));

    if (!baslangic || !bitis) {
        return gizli(interaction, '❌ Saat bilgisi geçersiz. Lütfen **SS:DD** biçiminde giriniz. (Örnek: 14:00)');
    }

    if (kazanc === null) {
        return gizli(interaction, '❌ Kazanç yalnızca rakamlardan oluşmalıdır. (Örnek: 25000)');
    }

    if (!isletme || !bilgi) {
        return gizli(interaction, '❌ İşletme adı ve faaliyet bilgisi boş bırakılamaz.');
    }

    rapor.ekle({ userId: interaction.user.id, isletme, baslangic, bitis, kazanc, bilgi });

    // Rapor, komutun kullanıldığı kanala herkese açık olarak gönderilir
    await interaction.reply({
        embeds: [raporEmbed({ kullanici: interaction.user, isletme, baslangic, bitis, kazanc, bilgi })],
        allowedMentions: BILDIRIMSIZ,
    });
}

module.exports = {
    formAc,

    modalOnek: ONEK,
    modalIsle(interaction) {
        if (interaction.customId === FORM_ID) return raporGonder(interaction);
    },
};
