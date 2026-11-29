import 'dotenv/config';
import Server from './src/Server.js';
import { connectDB } from './src/config/db.config.js';

// Entry Point
async function main() {
    if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET manquant dans le fichier .env');
    }
    await connectDB();                          // 1. base MongoDB
    new Server(process.env.PORT ?? 3000).start(); // 2. serveur Express
}

main().catch(err => {
    console.error('Échec du démarrage :', err.message);
    process.exit(1);
});
