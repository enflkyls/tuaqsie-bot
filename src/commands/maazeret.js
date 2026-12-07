const { SlashCommandBuilder } = require('discord.js');
<<<<<<< HEAD
const { formAc } = require('../interactions/maazeret');
=======
const { bildirFormuAc } = require('../interactions/maazeret');
>>>>>>> 78edf61f6c03847c63e6353c899cae1f2ff7f058

module.exports = [
    // ==================================================
    // /maazeret-bildir  →  form açar
    // ==================================================
    {
<<<<<<< HEAD
        kategori: '📝 MAAZERET SİSTEMİ',
=======
>>>>>>> 78edf61f6c03847c63e6353c899cae1f2ff7f058
        data: new SlashCommandBuilder()
            .setName('maazeret-bildir')
            .setDescription('Maazeret bildirir (en fazla 3 gün).'),

<<<<<<< HEAD
        execute: formAc,
=======
        async execute(interaction) {
            await bildirFormuAc(interaction);
        },
>>>>>>> 78edf61f6c03847c63e6353c899cae1f2ff7f058
    },
];
