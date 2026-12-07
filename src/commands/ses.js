const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const {
    joinVoiceChannel, getVoiceConnection, entersState, VoiceConnectionStatus,
} = require('@discordjs/voice');
const { gizli } = require('../lib/yardimcilar');

const KATEGORI = '🔊 SES SİSTEMİ';

module.exports = [
    // ==================================================
    // /sesegir
    // ==================================================
    {
        kategori: KATEGORI,
        adminOnly: true,
        data: new SlashCommandBuilder()
            .setName('sesegir')
            .setDescription('Botu bulunduğun ses kanalına sokar.'),

        async execute(interaction) {
            if (!interaction.inGuild()) {
                await gizli(interaction, '❌ Bu komut sunucuda kullanılabilir.');
                return;
            }

            const kanal = interaction.member.voice?.channel;

            if (!kanal) {
                await gizli(interaction, '❌ Önce bir ses kanalına gir.');
                return;
            }

            await interaction.deferReply({ flags: MessageFlags.Ephemeral });

            try {
                // Bot zaten başka kanaldaysa joinVoiceChannel onu yeni kanala taşır.
                const baglanti = joinVoiceChannel({
                    channelId: kanal.id,
                    guildId: kanal.guild.id,
                    adapterCreator: kanal.guild.voiceAdapterCreator,
                    selfDeaf: true,
                });

                await entersState(baglanti, VoiceConnectionStatus.Ready, 15_000);

                await interaction.editReply(`🔊 ${kanal.name} kanalına katıldım!`);
            } catch (hata) {
                getVoiceConnection(kanal.guild.id)?.destroy();
                await interaction.editReply(`❌ Ses bağlantısı hatası: ${hata.message}`);
            }
        },
    },

    // ==================================================
    // /sestenayril
    // ==================================================
    {
        kategori: KATEGORI,
        adminOnly: true,
        data: new SlashCommandBuilder()
            .setName('sestenayril')
            .setDescription('Botu ses kanalından çıkarır.'),

        async execute(interaction) {
            if (!interaction.inGuild()) {
                await gizli(interaction, '❌ Bu komut sunucuda kullanılabilir.');
                return;
            }

            const baglanti = getVoiceConnection(interaction.guildId);

            if (!baglanti) {
                await gizli(interaction, '❌ Bot ses kanalında değil.');
                return;
            }

            baglanti.destroy();

            await gizli(interaction, '🔇 Bot ses kanalından ayrıldı.');
        },
    },
];
