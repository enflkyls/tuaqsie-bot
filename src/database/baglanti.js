const path = require('node:path');
// Node'un kendi SQLite modülü: ekstra paket ya da derleme gerektirmez (Node 22.13+)
const { DatabaseSync } = require('node:sqlite');

const db = new DatabaseSync(path.join(__dirname, '..', '..', 'tuaqsie_holding.db'));
db.exec('PRAGMA journal_mode = WAL');

db.exec(`
    CREATE TABLE IF NOT EXISTS maas_kisileri (
        user_id  TEXT PRIMARY KEY,
        rutbe    TEXT NOT NULL,
        miktar   INTEGER NOT NULL,
        aciklama TEXT,
        ekleyen  TEXT,
        tarih    TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS maazeretler (
        message_id     TEXT PRIMARY KEY,
        user_id        TEXT NOT NULL,
        gun            INTEGER NOT NULL,
        aciklama       TEXT NOT NULL,
        durum          TEXT NOT NULL DEFAULT 'bekliyor' CHECK (durum IN ('bekliyor', 'onaylandi', 'reddedildi')),
        karar_veren    TEXT,
        karar_aciklama TEXT,
        tarih          TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS gunluk_raporlar (
        id        INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id   TEXT NOT NULL,
        isletme   TEXT NOT NULL,
        baslangic TEXT NOT NULL,
        bitis     TEXT NOT NULL,
        kazanc    INTEGER NOT NULL,
        bilgi     TEXT NOT NULL,
        tarih     TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS mesai_kanallari (
        channel_id TEXT PRIMARY KEY
    );

    -- Her ses oturumu bir kayıttır. bitis NULL ise kişi şu an mesaidedir.
    CREATE TABLE IF NOT EXISTS mesai_kayitlari (
        id          INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id     TEXT NOT NULL,
        kanal_id    TEXT NOT NULL,
        baslangic   TEXT NOT NULL,
        bitis       TEXT,
        saniye      INTEGER NOT NULL DEFAULT 0,
        son_gorulme TEXT NOT NULL
    );

    -- Bir kişinin aynı anda sadece 1 aktif mesaisi olabilir
    CREATE UNIQUE INDEX IF NOT EXISTS aktif_mesai
        ON mesai_kayitlari (user_id) WHERE bitis IS NULL;

    CREATE TABLE IF NOT EXISTS yoklamalar (
        message_id TEXT PRIMARY KEY,
        saat       TEXT NOT NULL,
        mekan      TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS yoklama_katilim (
        message_id TEXT NOT NULL,
        user_id    TEXT NOT NULL,
        durum      TEXT NOT NULL CHECK (durum IN ('katil', 'katilma')),
        PRIMARY KEY (message_id, user_id)
    );
`);

module.exports = db;
