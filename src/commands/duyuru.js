const { SlashCommandBuilder, ChannelType } = require('discord.js');
const { RENKLER } = require('../lib/duyuruPaneli');
const { formAc } = require('../interactions/duyuru');

module.exports = [
    // ==================================================
    // /duyuru  →  seçenekleri alır, metin için form açar
    // ==================================================
    {
        kategori: '📢 DUYURU SİSTEMİ',
        adminOnly: true,
        data: new SlashCommandBuilder()
            .setName('duyuru')
            .setDescription('Duyuru gönderir. Metin, komuttan sonra açılan formda yazılır.')
            .addStringOption((o) =>
                o.setName('renk')
                    .setDescription('Duyurunun yan çizgi rengi (boşsa mavi)')
                    .addChoices(...Object.entries(RENKLER).map(([value, r]) => ({ name: r.ad, value }))))
            .addStringOption((o) =>
                o.setName('everyone')
                    .setDescription('@everyone etiketi atılsın mı? (boşsa atılmaz)')
                    .addChoices({ name: 'Evet', value: 'evet' }, { name: 'Hayır', value: 'hayir' }))
            .addChannelOption((o) =>
                o.setName('kanal')
                    .setDescription('Duyurunun gideceği kanal (boşsa bu kanal)')
                    .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)),

        execute: formAc,
    },
];
