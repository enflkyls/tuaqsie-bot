const fs = require('node:fs');
const path = require('node:path');
const { Collection, PermissionFlagsBits } = require('discord.js');

/**
 * commands/ klasöründeki her dosya bir komut dizisi export eder:
 *   { kategori, adminOnly, data, execute }
 * Yeni komut eklemek için ilgili dosyaya obje eklemen yeterli.
 */
function komutlariYukle() {
    const komutlar = new Collection();
    const klasor = path.join(__dirname, '..', 'commands');

    for (const dosya of fs.readdirSync(klasor).filter((d) => d.endsWith('.js'))) {
        for (const komut of require(path.join(klasor, dosya))) {
            // Yönetici komutları, yetkisi olmayanların menüsünde hiç görünmez.
            if (komut.adminOnly) {
                komut.data.setDefaultMemberPermissions(PermissionFlagsBits.Administrator);
            }
            komutlar.set(komut.data.name, komut);
        }
    }

    return komutlar;
}

module.exports = { komutlariYukle };
