const fs = require('node:fs');
const path = require('node:path');
const { Client, Collection, Events, GatewayIntentBits, MessageFlags, PermissionFlagsBits } = require('discord.js');

const config = require('./config');
const { yoneticiMi } = require('./lib/yardimcilar');
const { butonIsle } = require('./interactions/butonlar');
const { modalIsle } = require('./interactions/maazeret');

if (!config.token) {
    console.error('❌ DISCORD_TOKEN bulunamadı! .env dosyasını kontrol et.');
    process.exit(1);
}

// ==================================================
// CLIENT
// ==================================================

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildVoiceStates, // /sesegir için gerekli
        GatewayIntentBits.GuildMembers,     // /dm-rol için gerekli (Portal'dan açılmalı)
    ],
});

// ==================================================
// KOMUTLARI YÜKLE
// ==================================================

client.commands = new Collection();

const komutKlasoru = path.join(__dirname, 'commands');

for (const dosya of fs.readdirSync(komutKlasoru).filter((d) => d.endsWith('.js'))) {
    const komutlar = require(path.join(komutKlasoru, dosya));

    for (const komut of [].concat(komutlar)) {
        // Yönetici komutları, yetkisi olmayanların menüsünde hiç görünmez.
        if (komut.adminOnly) {
            komut.data.setDefaultMemberPermissions(PermissionFlagsBits.Administrator);
        }
        client.commands.set(komut.data.name, komut);
    }
}

// ==================================================
// HAZIR OLUNCA
// ==================================================

client.once(Events.ClientReady, async (c) => {
    try {
        await c.application.commands.set(client.commands.map((k) => k.data.toJSON()));
        console.log(`Slash komutları başarıyla yüklendi! (${client.commands.size} komut)`);
    } catch (hata) {
        console.error('Slash komutları yüklenemedi:', hata);
    }

    console.log('======================================');
    console.log(`BOT: ${c.user.tag}`);
    console.log('KURUM: TUAQSIE HOLDING');
    console.log('DURUM: AKTİF');
    console.log('MESAİ SİSTEMİ: AKTİF');
    console.log('MAAŞ LİSTESİ: AKTİF');
    console.log('======================================');
});

// ==================================================
// ETKİLEŞİMLER (slash komut + buton)
// ==================================================

client.on(Events.InteractionCreate, async (interaction) => {
    try {
        if (interaction.isChatInputCommand()) {
            const komut = client.commands.get(interaction.commandName);
            if (!komut) return;

            if (komut.adminOnly && !yoneticiMi(interaction)) {
                await interaction.reply({
                    content: '❌ Bu komutu kullanmak için yönetici olmalısın.',
                    flags: MessageFlags.Ephemeral,
                });
                return;
            }

            await komut.execute(interaction);
            return;
        }

        if (interaction.isButton()) {
            await butonIsle(interaction);
            return;
        }

        if (interaction.isModalSubmit()) {
            await modalIsle(interaction);
        }
    } catch (hata) {
        console.error('Komut hatası:', hata);

        if (!interaction.isRepliable()) return;

        const mesaj = { content: '❌ Komut çalıştırılırken hata oluştu.', flags: MessageFlags.Ephemeral };

        try {
            if (interaction.deferred || interaction.replied) {
                await interaction.followUp(mesaj);
            } else {
                await interaction.reply(mesaj);
            }
        } catch {
            // Etkileşim süresi dolmuş olabilir, yapacak bir şey yok.
        }
    }
});

process.on('unhandledRejection', (hata) => console.error('Yakalanmamış hata:', hata));

client.login(config.token);
