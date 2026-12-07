const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const config = require('../config');

const DIGER = '❓ DİĞER';

module.exports = [
    // ==================================================
    // /yardim  →  komut listesi, komutlardan otomatik üretilir
    // ==================================================
    {
        kategori: DIGER,
        data: new SlashCommandBuilder()
            .setName('yardim')
            .setDescription('Botun bütün komutlarını gösterir.'),

        async execute(interaction) {
            const kategoriler = new Map();

            for (const komut of interaction.client.commands.values()) {
                const kategori = komut.kategori ?? DIGER;
                const satirlar = kategoriler.get(kategori) ?? [];
                satirlar.push(`\`/${komut.data.name}\` - ${komut.data.description}`);
                kategoriler.set(kategori, satirlar);
            }

            // "Diğer" her zaman en sonda olsun
            const sirali = [...kategoriler].sort(([a], [b]) => (a === DIGER) - (b === DIGER));

            const embed = new EmbedBuilder()
                .setTitle('🏢 TUAQSIE HOLDING • BOT KOMUTLARI')
                .setDescription(sirali.map(([baslik, satirlar]) => `**${baslik}**\n${satirlar.join('\n')}`).join('\n\n'))
                .setColor(config.renkler.koyuMavi)
                .setFooter({ text: 'Tuaqsie Holding • Yönetim Sistemi' });

            await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
        },
    },
];
