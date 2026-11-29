import fs from 'node:fs';
import { XMLParser } from 'fast-xml-parser';
import { models, DATA_FILE } from './modelLoader.js';
import User from '../models/User.js';

const parser = new XMLParser({
    ignoreDeclaration: true,
    parseTagValue: false,
    isArray: (name) => name in models // <Author> répété -> tableau
});

export function readDataFile() {
    const { data } = parser.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    return data;
}

// Crée les collections + index, puis importe biblio.data.xml
export async function initDatabase({ reset = false } = {}) {
    const report = [];
    const all = { ...models, User };

    for (const [name, Model] of Object.entries(all)) {
        await Model.createCollection();
        await Model.syncIndexes();
        if (reset) await Model.deleteMany({});
        report.push(`collection "${Model.collection.name}" prête (${name})`);
    }

    const data = readDataFile();
    for (const [name, Model] of Object.entries(models)) {
        const rows = data[name] ?? [];
        if (rows.length === 0) continue;
        if ((await Model.countDocuments()) > 0) {
            report.push(`${name} : déjà des données, import ignoré (utiliser db:reset pour repartir de zéro)`);
            continue;
        }
        const inserted = await Model.insertMany(rows); // validation du schéma incluse
        report.push(`${name} : ${inserted.length} document(s) importé(s) depuis biblio.data.xml`);
    }
    return report;
}
