import express from 'express';
import cors from 'cors';
import { authorsList } from './controllers/author.controller.js';
import authorRouter from './routers/author.router.js';
import authRouter from './routers/auth.router.js';
import { xmlBodyParser, xmlToObject, xmlResponse } from './middlewares/xml.middleware.js';
import { notFound, errorHandler } from './middlewares/error.middleware.js';

export default class Server {
    // les 4 étapes
    // 1 - création d'une instance du serveur
    constructor(port = 3000) {
        this.app = express();
        this.port = port;
        this.config();
        this.routes();
    }

    // 2 - Configuration à l'aide de middlewares (l'ordre compte !)
    config() {
        this.app.use(xmlResponse);               // ajoute res.sendData() (JSON ou XML)
        this.app.use(express.static('public'));
        this.app.use(cors());                    // accepter n'importe quel domaine (React sur un autre port)
        this.app.use(express.json());            // corps JSON  -> req.body
        this.app.use(xmlBodyParser);             // corps XML (texte brut)
        this.app.use(xmlToObject);               // XML -> objet -> req.body
    }

    // 3 - Routage (déclaration des routes)
    routes() {
        this.app.get('/biblio/authors-list', authorsList);
        this.app.use('/biblio/api/auth', authRouter);
        this.app.use('/biblio/api/authors', authorRouter);

        this.app.use(notFound);
        this.app.use(errorHandler); // doit rester en dernier
    }

    // 4 - Démarrage du serveur
    start(callback) {
        callback ??= () => console.log(`Serveur démarré sur le port ${this.port}`);
        return this.app.listen(this.port, callback);
    }
}
