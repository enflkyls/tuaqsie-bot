const { SlashCommandBuilder } = require('discord.js');
const { bildirFormuAc } = require('../interactions/maazeret');

module.exports = [
    // ==================================================
    // /maazeret-bildir  →  form açar
    // ==================================================
    {
        data: new SlashCommandBuilder()
            .setName('maazeret-bildir')
            .setDescription('Maazeret bildirir (en fazla 3 gün).'),

        async execute(interaction) {
            await bildirFormuAc(interaction);
        },
    },
];
