const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const config = require('../config');

const BUTON = {
    baslat: 'tuaqsie:mesai_baslat',
    durdur: 'tuaqsie:mesai_durdur',
};

function mesaiPanelEmbed() {
    return new EmbedBuilder()
        .setTitle('🏢 TUAQSIE HOLDING • MESAİ PANELİ')
        .setDescription(
            'Tüm personelin dikkatine!\n\n' +
            'Mesai işlemlerinizi aşağıdaki butonlardan ' +
            'gerçekleştirebilirsiniz.\n\n' +
            '🟢 **Mesai Başlat:** Çalışma sürenizi başlatır.\n' +
            '🔴 **Mesai Durdur:** Çalışma sürenizi durdurur.\n\n' +
            '📊 Mesai kayıtlarınız sistemde saklanmaktadır.',
        )
        .setColor(config.renkler.koyuMavi)
        .setFooter({ text: 'Tuaqsie Holding • Personel Yönetimi' })
        .setTimestamp();
}

function mesaiButonlari() {
    return new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId(BUTON.baslat)
            .setLabel('Mesai Başlat')
            .setEmoji('🟢')
            .setStyle(ButtonStyle.Success),
        new ButtonBuilder()
            .setCustomId(BUTON.durdur)
            .setLabel('Mesai Durdur')
            .setEmoji('🔴')
            .setStyle(ButtonStyle.Danger),
    );
}

module.exports = { BUTON, mesaiPanelEmbed, mesaiButonlari };
