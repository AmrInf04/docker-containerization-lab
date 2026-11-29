import 'dotenv/config';
import db, { connectDB } from '../src/config/db.config.js';
import { initDatabase } from '../src/xml/seed.js';

const reset = process.argv.includes('--reset');
try {
    await connectDB();
    (await initDatabase({ reset })).forEach((l) => console.log(' •', l));
    console.log(reset ? 'Base réinitialisée depuis le XML.' : 'Base initialisée depuis le XML.');
} catch (e) {
    console.error('Échec :', e.message);
    process.exitCode = 1;
} finally {
    await db.disconnect();
}
