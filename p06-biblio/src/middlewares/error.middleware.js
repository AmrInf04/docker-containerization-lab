// Gestionnaire d'erreurs central (toujours en dernier dans Server.js)
export function notFound(req, res) {
    res.sendData(404, { message: `Route introuvable : ${req.method} ${req.originalUrl}` }, 'error');
}

export function errorHandler(err, req, res, _next) {
    let status = err.status ?? err.statusCode ?? 500;
    let message = err.message;

    if (err.name === 'ValidationError') status = 400;          // Mongoose
    if (err.code === 11000) { status = 409; message = 'Valeur déjà existante'; }
    if (status >= 500) { console.error(err); message = 'Erreur interne du serveur'; }

    res.sendData(status, { message }, 'error');
}
