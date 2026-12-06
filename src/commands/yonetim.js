const {
    SlashCommandBuilder, EmbedBuilder, MessageFlags, ActivityType, PresenceUpdateStatus,
} = require('discord.js');
const config = require('../config');

const DURUMLAR = {
    online: { ad: 'Çevrimiçi', status: PresenceUpdateStatus.Online },
    idle: { ad: 'Boşta', status: PresenceUpdateStatus.Idle },
    dnd: { ad: 'Rahatsız Etmeyin', status: PresenceUpdateStatus.DoNotDisturb },
};

module.exports = [
    // ==================================================
    // /durum
    // ==================================================
    {
        adminOnly: true,
        data: new SlashCommandBuilder()
            .setName('durum')
            .setDescription('Botun çevrimiçi durumunu değiştirir.')
            .addStringOption((o) =>
                o.setName('durum')
                    .setDescription('Yeni durum')
                    .setRequired(true)
                    .addChoices(
                        ...Object.entries(DURUMLAR).map(([value, d]) => ({ name: d.ad, value })),
                    )),

        async execute(interaction) {
            const secim = DURUMLAR[interaction.options.getString('durum', true)];

            interaction.client.user.setPresence({
                status: secim.status,
                activities: [{ name: 'Tuaqsie Holding | Görev Başında', type: ActivityType.Playing }],
            });

            await interaction.reply({
                content: `✅ Bot durumu ${secim.ad} olarak değiştirildi.`,
                flags: MessageFlags.Ephemeral,
            });
        },
    },

    // ==================================================
    // /dm
    // ==================================================
    {
        adminOnly: true,
        data: new SlashCommandBuilder()
            .setName('dm')
            .setDescription('Bir kullanıcıya özel mesaj gönderir.')
            .addUserOption((o) =>
                o.setName('kullanici').setDescription('Mesaj gönderilecek kişi').setRequired(true))
            .addStringOption((o) =>
                o.setName('mesaj').setDescription('Gönderilecek mesaj').setRequired(true).setMaxLength(4000)),

        async execute(interaction) {
            const kullanici = interaction.options.getUser('kullanici', true);
            const mesaj = interaction.options.getString('mesaj', true);

            const embed = new EmbedBuilder()
                .setTitle('📩 TUAQSIE HOLDING • BİLGİLENDİRME')
                .setDescription(mesaj)
                .setColor(config.renkler.mavi)
                .addFields({ name: 'Gönderen Kurum', value: 'Tuaqsie Holding' })
                .setFooter({ text: 'Tuaqsie Holding • Resmî Personel Bildirimi' });

            try {
                await kullanici.send({ embeds: [embed] });
                await interaction.reply({
                    content: `✅ ${kullanici} kullanıcısına DM gönderildi.`,
                    flags: MessageFlags.Ephemeral,
                });
            } catch {
                await interaction.reply({
                    content: '❌ Kullanıcının DM mesajları kapalı olabilir.',
                    flags: MessageFlags.Ephemeral,
                });
            }
        },
    },
];
