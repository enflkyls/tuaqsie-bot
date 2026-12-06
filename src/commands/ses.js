const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const { joinVoiceChannel, getVoiceConnection, entersState, VoiceConnectionStatus } = require('@discordjs/voice');

module.exports = [
    // ==================================================
    // /sesegir
    // ==================================================
    {
        adminOnly: true,
        data: new SlashCommandBuilder()
            .setName('sesegir')
            .setDescription('Botu bulunduğun ses kanalına sokar.'),

        async execute(interaction) {
            if (!interaction.inGuild()) {
                await interaction.reply({ content: '❌ Bu komut sunucuda kullanılabilir.', flags: MessageFlags.Ephemeral });
                return;
            }

            const kanal = interaction.member.voice?.channel;

            if (!kanal) {
                await interaction.reply({ content: '❌ Önce bir ses kanalına gir.', flags: MessageFlags.Ephemeral });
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
        adminOnly: true,
        data: new SlashCommandBuilder()
            .setName('sestenayril')
            .setDescription('Botu ses kanalından çıkarır.'),

        async execute(interaction) {
            if (!interaction.inGuild()) {
                await interaction.reply({ content: '❌ Bu komut sunucuda kullanılabilir.', flags: MessageFlags.Ephemeral });
                return;
            }

            const baglanti = getVoiceConnection(interaction.guildId);

            if (!baglanti) {
                await interaction.reply({ content: '❌ Bot ses kanalında değil.', flags: MessageFlags.Ephemeral });
                return;
            }

            baglanti.destroy();

            await interaction.reply({ content: '🔇 Bot ses kanalından ayrıldı.', flags: MessageFlags.Ephemeral });
        },
    },
];
