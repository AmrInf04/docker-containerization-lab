import express from 'express';
import { XMLParser, XMLBuilder, XMLValidator } from 'fast-xml-parser';

const parser = new XMLParser({
    ignoreDeclaration: true,
    parseTagValue: false // tout reste en texte ; la validation convertit ce qu'il faut
});
const builder = new XMLBuilder({ format: true });

// 1) Lit le corps brut quand Content-Type = application/xml ou text/xml
export const xmlBodyParser = express.text({ type: ['application/xml', 'text/xml'] });

// 2) Transforme ce texte XML en objet JS : <author><name>..</name></author> -> {name: ..}
//    Après ce middleware, req.body a la même forme qu'avec du JSON.
export function xmlToObject(req, res, next) {
    if (typeof req.body !== 'string') return next();

    const valid = XMLValidator.validate(req.body);
    if (valid !== true) {
        return res.sendData(400, { message: `XML mal formé : ${valid.err.msg}` }, 'error');
    }
    const parsed = parser.parse(req.body);
    const root = Object.keys(parsed)[0];
    req.body = parsed[root];
    next();
}

// 3) Ajoute res.sendData() : répond en JSON, ou en XML si le client envoie Accept: application/xml
//    - un objet seul   : sendData(200, obj, 'author')
//    - une liste       : sendData(200, liste, 'authors', 'author')  ->  <authors><author/>...</authors>
export function xmlResponse(req, res, next) {
    res.sendData = (status, data, root, item) => {
        const plain = JSON.parse(JSON.stringify(data)); // applique toJSON() de Mongoose
        if (req.accepts(['json', 'xml']) === 'xml') {
            const tree = Array.isArray(plain) ? { [root]: { [item]: plain } } : { [root]: plain };
            return res.status(status).type('application/xml').send(builder.build(tree));
        }
        return res.status(status).json(plain);
    };
    next();
}
