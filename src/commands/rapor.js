const { SlashCommandBuilder } = require('discord.js');
const { formAc } = require('../interactions/rapor');

module.exports = [
    // ==================================================
    // /gunluk-rapor  →  form açar
    // ==================================================
    {
        kategori: '📑 RAPOR SİSTEMİ',
        data: new SlashCommandBuilder()
            .setName('gunluk-rapor')
            .setDescription('Günlük faaliyet raporu sunar.'),

        execute: formAc,
    },
];
