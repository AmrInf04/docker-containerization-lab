import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { XMLParser } from 'fast-xml-parser';

const here = path.dirname(fileURLToPath(import.meta.url));
export const MODEL_FILE = path.resolve(here, '../../xml/biblio.model.xml');
export const DATA_FILE = path.resolve(here, '../../xml/biblio.data.xml');

const TYPES = { string: String, number: Number, boolean: Boolean, date: Date };
const isTrue = (v) => v === true || v === 'true';
const limit = (v) => (v === undefined ? undefined : v === 'currentYear' ? new Date().getFullYear() : Number(v));

// --- Lecture du fichier de modélisation ---
const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '',
    isArray: (name) => name === 'collection' || name === 'field'
});

function loadDefinitions() {
    const { database } = parser.parse(fs.readFileSync(MODEL_FILE, 'utf8'));
    const collections = {};
    for (const c of database.collection) {
        collections[c.name] = c.field.map((f) => {
            if (!TYPES[f.type]) throw new Error(`Type inconnu "${f.type}" (champ ${c.name}.${f.name})`);
            return {
                name: f.name,
                type: f.type,
                required: isTrue(f.required),
                unique: isTrue(f.unique),
                integer: isTrue(f.integer),
                min: limit(f.min),
                max: limit(f.max),
                minLength: f.minLength === undefined ? undefined : Number(f.minLength),
                maxLength: f.maxLength === undefined ? undefined : Number(f.maxLength)
            };
        });
    }
    return { name: database.name, collections };
}

export const definitions = loadDefinitions();

// --- Construction des schémas Mongoose à partir des définitions ---
function buildSchema(fields) {
    const shape = {};
    for (const f of fields) {
        const d = { type: TYPES[f.type] };
        if (f.required) d.required = true;
        if (f.unique) d.unique = true;
        if (f.type === 'string') {
            d.trim = true;
            if (f.minLength !== undefined) d.minlength = f.minLength;
            if (f.maxLength !== undefined) d.maxlength = f.maxLength;
        }
        if (f.type === 'number') {
            if (f.min !== undefined) d.min = f.min;
            if (f.max !== undefined) d.max = f.max;
            if (f.integer) d.validate = { validator: Number.isInteger, message: `${f.name} doit être un entier` };
        }
        shape[f.name] = d;
    }
    const schema = new mongoose.Schema(shape, {
        versionKey: false,
        toJSON: { virtuals: true, transform: (_doc, ret) => { delete ret._id; return ret; } }
    });
    schema.methods.toString = function () { return `${this.name} (${this.id})`; };
    return schema;
}

export const models = {};
for (const [name, fields] of Object.entries(definitions.collections)) {
    models[name] = mongoose.models[name] ?? mongoose.model(name, buildSchema(fields));
}
