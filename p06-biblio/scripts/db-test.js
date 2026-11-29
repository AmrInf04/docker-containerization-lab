import 'dotenv/config';
import db, { connectDB } from '../src/config/db.config.js';
import { models, definitions } from '../src/xml/modelLoader.js';
import { readDataFile } from '../src/xml/seed.js';

let failed = 0;
const check = (label, ok, detail = '') => {
    console.log(`${ok ? '✔' : '✘'} ${label}${detail ? ' : ' + detail : ''}`);
    if (!ok) failed++;
};

try {
    await connectDB();
    const data = readDataFile();
    const existing = (await db.connection.db.listCollections().toArray()).map((c) => c.name);

    for (const name of Object.keys(definitions.collections)) {
        const Model = models[name];
        const col = Model.collection.name;

        check(`collection "${col}" existe`, existing.includes(col), existing.includes(col) ? '' : 'lancer npm run db:init');

        const expected = (data[name] ?? []).length;
        const count = await Model.countDocuments();
        check(`${name} : données importées`, count >= expected, `${count} document(s) en base, ${expected} attendu(s) minimum`);

        // Aller-retour : écriture -> lecture -> suppression
        const sample = Object.fromEntries(
            definitions.collections[name].map((f) => [f.name, f.type === 'number' ? (f.min ?? 0) + 1 : 'Test écriture'])
        );
        const created = await Model.create(sample);
        const read = await Model.findById(created.id);
        check(`${name} : écriture + lecture`, read !== null);
        await Model.findByIdAndDelete(created.id);

        // Le schéma issu du XML doit rejeter une donnée invalide
        const bad = Object.fromEntries(definitions.collections[name].map((f) => [f.name, f.type === 'number' ? -1 : 'x']));
        let rejected = false;
        try { await Model.create(bad); } catch { rejected = true; }
        check(`${name} : donnée invalide refusée`, rejected);
    }
} catch (e) {
    check('connexion / exécution', false, e.message);
} finally {
    await db.disconnect();
}
console.log(failed ? `\n${failed} test(s) en échec` : '\nTout fonctionne ✔');
process.exitCode = failed ? 1 : 0;
