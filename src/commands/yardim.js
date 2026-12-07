const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const config = require('../config');

<<<<<<< HEAD
const DIGER = '❓ DİĞER';
=======
const KATEGORILER = [
    ['📋 PERSONEL SİSTEMİ', [
        ['/rollcall', 'Personel yoklaması'],
    ]],
    ['⏱️ MESAİ SİSTEMİ', [
        ['/mesai-panel', 'Mesai paneli'],
        ['/mesai-baslat', 'Mesai başlat'],
        ['/mesai-durdur', 'Mesai durdur'],
        ['/mesai-istatistik', 'Mesai listesi (rol sahipleri)'],
        ['/mesai-kontrol', 'Personel kontrolü'],
    ]],
    ['💰 MAAŞ SİSTEMİ', [
        ['/maas-listesi', 'Maaş alanlar listesi'],
        ['/maas-bilgi', 'Kişinin maaş detayları'],
        ['/maas-ekle', 'Kişiye maaş ekle / güncelle'],
        ['/maas-kaldir', 'Kişiyi maaş listesinden çıkar'],
    ]],
    ['📝 MAAZERET SİSTEMİ', [
        ['/maazeret-bildir', 'Maazeret bildir (en fazla 3 gün)'],
    ]],
    ['🚨 GÖREV SİSTEMİ', [
        ['/gorevcagrisi', 'Görev çağrısı gönder'],
    ]],
    ['⚙️ BOT YÖNETİMİ', [
        ['/durum', 'Bot durumunu değiştir'],
        ['/dm', 'Özel mesaj gönder'],
        ['/dm-rol', 'Mesai rolündekilere toplu DM'],
    ]],
    ['🔊 SES SİSTEMİ', [
        ['/sesegir', 'Ses kanalına gir'],
        ['/sestenayril', 'Ses kanalından ayrıl'],
    ]],
    ['❓ DİĞER', [
        ['/yardim', 'Komut listesi'],
    ]],
];

const ACIKLAMA = KATEGORILER
    .map(([baslik, komutlar]) =>
        `**${baslik}**\n` + komutlar.map(([ad, acik]) => `\`${ad}\` - ${acik}`).join('\n'))
    .join('\n\n');
>>>>>>> 78edf61f6c03847c63e6353c899cae1f2ff7f058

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
