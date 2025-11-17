// Chargement des variables d'environnement
import 'dotenv/config';

const SERVER_PORT = process.env.SERVER_PORT;
const SERVER_URL = process.env.SERVER_URL;

// Imports
import express from 'express';
import cors from 'cors';
import fileUpload from 'express-fileupload';
import { apiRouter } from './routers/index.js';
import { notFoundMiddleware, errorMiddleware } from './middlewares/error.middleware.js';
import { xss } from 'express-xss-sanitizer';

// Creation de l'app Express
const app = express();

// Autoriser les requêtes Cross-Origin venu de notre front
app.use(cors('http://localhost:5173')); // * = autorité tous les domaines

// Servir les fichiers statiques (images) depuis le dossier public
app.use('/img', express.static('public/img'));

// Middleware pour parser les données JSON entrantes
app.use(express.json());

// Middleware pour gérer les uploads de fichiers
app.use(fileUpload({
  createParentPath: true,
  limits: { 
    fileSize: 2 * 1024 * 1024 // 2MB max
  }
}));

// Body sanitizer anti-XSS
app.use(xss());

// Api router (avec préfixe et/ou version)
app.use(/* "/api", */ apiRouter);

// Middlewares d'erreurs
app.use(errorMiddleware);

// Middleware pour gérer les routes non trouvées (404)
app.use(notFoundMiddleware);

// Démarrer le serveur
const port = SERVER_PORT || 3000;
app.listen(port, () => {
  console.log(`🚀 Cinédélices en ligne sur le port ${port} avec url ${SERVER_URL}`);
});