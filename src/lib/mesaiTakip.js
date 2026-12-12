const config = require('../config');
const { mesai } = require('../database');
const { baslangicEmbed, bitisEmbed } = require('./mesaiPaneli');

const KALP_ATISI_MS = 60_000;

const personelMi = (uye) => uye.roles.cache.has(config.roller.personel);

/** DM kapalıysa sessizce geçer. */
async function dmGonder(uye, embed) {
    try {
        await uye.send({ embeds: [embed] });
    } catch {
        // Kullanıcının DM'leri kapalı
    }
}

// ==================================================
// SES KANALI OLAYI: girince başlar, çıkınca biter
// ==================================================

async function sesDegisti(eskiDurum, yeniDurum) {
    const uye = yeniDurum.member ?? eskiDurum.member;
    if (!uye || uye.user.bot) return;

    const eskiKanal = eskiDurum.channelId;
    const yeniKanal = yeniDurum.channelId;
    if (eskiKanal === yeniKanal) return; // sadece mikrofon/kulaklık değişimi

    const kanallar = mesai.kanallar();
    const eskiMesaide = kanallar.includes(eskiKanal);
    const yeniMesaide = kanallar.includes(yeniKanal);

    // Mesai kanalları arasında geçiş: süre kesilmez
    if (eskiMesaide && yeniMesaide) {
        mesai.kanalDegistir(uye.id, yeniKanal);
        return;
    }

    if (yeniMesaide) {
        if (!personelMi(uye)) return;

        if (mesai.baslat(uye.id, yeniKanal)) {
            await dmGonder(uye, baslangicEmbed({ kanalAdi: yeniDurum.channel.name }));
        }
        return;
    }

    if (eskiMesaide) {
        const sonuc = mesai.bitir(uye.id);
        if (sonuc) await dmGonder(uye, bitisEmbed(sonuc));
    }
}

// ==================================================
// BOT AÇILIŞI: kapalıyken olanları düzelt
// ==================================================

async function acilisSenkronu(client) {
    const kanallar = mesai.kanallar();
    const seste = new Set();

    for (const guild of client.guilds.cache.values()) {
        for (const durum of guild.voiceStates.cache.values()) {
            if (!durum.channelId || !kanallar.includes(durum.channelId)) continue;

            const uye = durum.member ?? (await guild.members.fetch(durum.id).catch(() => null));
            if (!uye || uye.user.bot || !personelMi(uye)) continue;

            seste.add(uye.id);
            mesai.baslat(uye.id, durum.channelId); // zaten aktifse dokunmaz
        }
    }

    // Bot kapalıyken ayrılanların mesaisi, botun son görüldüğü ana kadar sayılır
    for (const kayit of mesai.aktifler()) {
        if (!seste.has(kayit.user_id)) mesai.bitir(kayit.user_id, kayit.son_gorulme);
    }
}

function mesaiTakipBaslat(client) {
    acilisSenkronu(client).catch((hata) => console.error('Mesai senkronu hatası:', hata));
    setInterval(() => mesai.kalpAtisi(), KALP_ATISI_MS);
}

module.exports = { sesDegisti, mesaiTakipBaslat };
