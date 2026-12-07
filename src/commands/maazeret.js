const { SlashCommandBuilder } = require('discord.js');
const { formAc } = require('../interactions/maazeret');

module.exports = [
    // ==================================================
    // /maazeret-bildir  →  form açar
    // ==================================================
    {
        kategori: '📝 MAAZERET SİSTEMİ',
        data: new SlashCommandBuilder()
            .setName('maazeret-bildir')
            .setDescription('Maazeret bildirir (en fazla 3 gün).'),

        execute: formAc,
    },
];
