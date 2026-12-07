const { Client, Events, GatewayIntentBits, MessageFlags } = require('discord.js');

const config = require('./config');
const { yoneticiMi } = require('./lib/yardimcilar');
<<<<<<< HEAD
const { komutlariYukle } = require('./lib/komutYukleyici');
const { etkilesimIsle } = require('./interactions');
=======
const { butonIsle } = require('./interactions/butonlar');
const { modalIsle } = require('./interactions/maazeret');
>>>>>>> 78edf61f6c03847c63e6353c899cae1f2ff7f058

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
        GatewayIntentBits.GuildMembers,     // /dm-rol için gerekli (Developer Portal'dan açılmalı)
    ],
});

client.commands = komutlariYukle();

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
    console.log('======================================');
});

// ==================================================
// ETKİLEŞİMLER (slash komut, buton, form)
// ==================================================

async function komutIsle(interaction) {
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
}

async function hataBildir(interaction, hata) {
    console.error('Komut hatası:', hata);

    if (!interaction.isRepliable()) return;

    const mesaj = { content: '❌ Komut çalıştırılırken hata oluştu.', flags: MessageFlags.Ephemeral };

    try {
        await (interaction.deferred || interaction.replied
            ? interaction.followUp(mesaj)
            : interaction.reply(mesaj));
    } catch {
        // Etkileşim süresi dolmuş olabilir, yapacak bir şey yok.
    }
}

client.on(Events.InteractionCreate, async (interaction) => {
    try {
        if (interaction.isChatInputCommand()) {
<<<<<<< HEAD
            await komutIsle(interaction);
        } else {
            await etkilesimIsle(interaction);
=======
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
>>>>>>> 78edf61f6c03847c63e6353c899cae1f2ff7f058
        }
    } catch (hata) {
        await hataBildir(interaction, hata);
    }
});

process.on('unhandledRejection', (hata) => console.error('Yakalanmamış hata:', hata));

client.login(config.token);
