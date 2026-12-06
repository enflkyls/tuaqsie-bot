const {
    SlashCommandBuilder, EmbedBuilder, MessageFlags, ActivityType, PresenceUpdateStatus,
} = require('discord.js');
const config = require('../config');

const DURUMLAR = {
    online: { ad: 'Çevrimiçi', status: PresenceUpdateStatus.Online },
    idle: { ad: 'Boşta', status: PresenceUpdateStatus.Idle },
    dnd: { ad: 'Rahatsız Etmeyin', status: PresenceUpdateStatus.DoNotDisturb },
};

function dmEmbed(mesaj) {
    return new EmbedBuilder()
        .setTitle('📩 TUAQSIE HOLDING • BİLGİLENDİRME')
        .setDescription(mesaj)
        .setColor(config.renkler.mavi)
        .addFields({ name: 'Gönderen Kurum', value: 'Tuaqsie Holding' })
        .setFooter({ text: 'Tuaqsie Holding • Resmî Personel Bildirimi' });
}

const bekle = (ms) => new Promise((r) => setTimeout(r, ms));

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

            try {
                await kullanici.send({ embeds: [dmEmbed(mesaj)] });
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

    // ==================================================
    // /dm-rol  →  mesai rolündeki herkese DM
    // ==================================================
    {
        adminOnly: true,
        data: new SlashCommandBuilder()
            .setName('dm-rol')
            .setDescription('Roldeki herkese özel mesaj gönderir.')
            .addStringOption((o) =>
                o.setName('mesaj').setDescription('Gönderilecek mesaj').setRequired(true).setMaxLength(4000)),

        async execute(interaction) {
            if (!interaction.inGuild()) {
                await interaction.reply({ content: '❌ Bu komut sunucuda kullanılabilir.', flags: MessageFlags.Ephemeral });
                return;
            }

            await interaction.deferReply();

            const mesaj = interaction.options.getString('mesaj', true);

            const uyeler = await interaction.guild.members.fetch();
            const hedefler = uyeler.filter((u) => !u.user.bot && u.roles.cache.has(config.roller.mesai));

            if (hedefler.size === 0) {
                await interaction.editReply('❌ Bu rolde kimse bulunamadı.');
                return;
            }

            let basarili = 0;
            let basarisiz = 0;

            for (const uye of hedefler.values()) {
                try {
                    await uye.send({ embeds: [dmEmbed(mesaj)] });
                    basarili++;
                } catch {
                    basarisiz++;
                }
                await bekle(1000); // Discord'un hız sınırına takılmamak için
            }

            await interaction.editReply(
                `✅ <@&${config.roller.mesai}> rolüne DM gönderildi.\n` +
                `Başarılı: **${basarili}** • DM'si kapalı / gönderilemeyen: **${basarisiz}**`,
            );
        },
    },
];