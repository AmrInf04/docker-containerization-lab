# Application Full-Stack Biblio — Architecture Conteneurisée (Docker & Docker Compose)

Application web full-stack de gestion bibliographique composée d'une interface **React (Vite)** servie par **Nginx**, d'une API REST **Node.js / Express** supportant la négociation de contenu **JSON / XML** et l'authentification **JWT**, ainsi que d'une base de données **MongoDB**, l'ensemble orchestré avec **Docker Compose**.

---

## Architecture Globale du Projet

```text
docker-tp/
├── docker-compose.yml       # Orchestration des 3 services (mongo, api, front)
├── .env.example             # Modèle des variables d'environnement
├── README.md                # Documentation complète du projet
├── p06-biblio/              # Back-end Node.js / Express / Mongoose
│   ├── Dockerfile           # Image de production Node.js 22 Alpine
│   ├── index.js             # Point d'entrée du serveur
│   ├── src/                 # Contrôleurs, routeurs, middlewares (JWT, XML), modèles
│   ├── scripts/             # Scripts d'initialisation de la base (db-init.js)
│   └── xml/                 # Données initiales et schémas XML
└── biblio-front/            # Front-end React / Vite
    ├── Dockerfile           # Build multi-stage (Node.js -> Nginx Alpine)
    └── src/                 # Composants UI, hooks personnalisés et client API
```

---

## Stack Technique

| Couche | Technologies | Port exposé |
| :--- | :--- | :--- |
| **Front-end** | React, Vite, Nginx (multi-stage build) | `80` (ou `8080` selon `.env`) |
| **Back-end** | Node.js 22, Express, JWT (`jsonwebtoken`), `bcrypt`, XML/JSON | `3000` |
| **Base de données** | MongoDB 7 (`mongo:7`) avec volume persistant | `27017` |

---

## Installation et Lancement Rapide

### 1. Cloner le dépôt
```bash
git clone https://github.com/AmrInf04/docker-containerization-lab.git
cd docker-containerization-lab
```

### 2. Configurer les variables d'environnement
Copiez le fichier d'exemple à la racine du projet (et ajustez les valeurs si nécessaire) :
```bash
cp .env.example .env
```

### 3. Construire et démarrer les conteneurs
```bash
docker compose up --build -d
```

### 4. Initialiser les données de démonstration (optionnel)
Si la base MongoDB démarre à vide, exécutez le script d'importation XML dans le conteneur `api` :
```bash
docker compose exec api node scripts/db-init.js
```

### 5. Arrêt et Nettoyage
* **Arrêter les conteneurs en conservant les données :**
  ```bash
  docker compose down
  ```
* **Arrêter les conteneurs et supprimer les volumes MongoDB :**
  ```bash
  docker compose down -v
  ```

---

## Accès aux Services et Endpoints

* **Interface Web (Front-end) :** `http://localhost` *(ou `http://localhost:8080` selon le mapping défini dans `docker-compose.yml`)*
* **API REST (Liste publique des auteurs) :** `http://localhost:3000/biblio/api/authors`
* **Vue HTML Back-end :** `http://localhost:3000/biblio/authors-list`

| Méthode | Endpoint | Description | Authentification |
| :--- | :--- | :--- | :--- |
| `POST` | `/biblio/api/auth/register` | Création d'un compte utilisateur | Publique |
| `POST` | `/biblio/api/auth/login` | Authentification et génération d'un token JWT | Publique |
| `GET` | `/biblio/api/authors` | Récupération de la liste des auteurs (JSON ou XML) | Publique |
| `POST` | `/biblio/api/authors` | Ajout d'un nouvel auteur (corps JSON ou XML) | **Requise (`Bearer <token>`)** |

---

## 1. Documentation Détaillée du Back-end (`p06-biblio`)

Le back-end est une API RESTful développée avec **Node.js** et **Express**, structurée selon une architecture en couches :

$$\text{Routes} \rightarrow \text{Middlewares} \rightarrow \text{Contrôleurs} \rightarrow \text{Services} \rightarrow \text{Repositories} \rightarrow \text{Modèles Mongoose}$$

### Architecture interne
* **`index.js` & `src/Server.js` :** Point d'entrée qui initialise la connexion à MongoDB (`db.config.js`), configure la chaîne de middlewares (CORS, analyseurs JSON et XML, gestion des erreurs) et démarre le serveur HTTP sur le port `3000`.
* **`src/routers/` (`auth.router.js`, `author.router.js`) :** Définit les points d'entrée de l'API sous le préfixe `/biblio/api` et applique les middlewares de validation ou d'authentification avant d'atteindre les contrôleurs.
* **`src/middlewares/` :**
  * `xml.middleware.js` : Assure la négociation de contenu (*Content Negotiation*). Il convertit les corps de requêtes XML entrants en objets JavaScript (`xmlBodyParser`, `xmlToObject`) et fournit la méthode `res.sendData()` capable de sérialiser la réponse en **JSON** ou en **XML** selon l'en-tête `Accept` du client.
  * `auth.middleware.js` : Intercepte les routes protégées (`POST /authors`), extrait le jeton `Authorization: Bearer <token>` et vérifie sa signature JWT avant d'autoriser l'écriture en base.
  * `validate.middleware.js` & `error.middleware.js` : Valident les données entrantes (identifiants, champs obligatoires) et centralisent le formatage des erreurs HTTP (`400`, `401`, `404`, `409`, `500`).
* **`src/controllers/` & `src/services/` :** Séparent la logique HTTP (`req`, `res`) de la logique métier (hachage des mots de passe, génération des tokens JWT avec expiration, règles de gestion des auteurs).
* **`src/repositories/` & `src/models/` :** Encapsulent les requêtes MongoDB via **Mongoose** (`User`, `Author`) afin d'isoler la couche d'accès aux données.
* **`scripts/db-init.js` & `xml/` :** Peuplent automatiquement la collection `authors` à partir des fichiers XML initiaux lors de l'initialisation de la base.

---

## 2. Documentation Détaillée du Front-end (`biblio-front`)

Le front-end est une Single Page Application (SPA) réactive développée avec **React** et compilée avec **Vite**.

### Architecture interne
* **`src/main.jsx` & `src/App.jsx` :** Point d'entrée de l'application React qui orchestre l'affichage conditionnel entre la consultation publique et l'espace d'administration selon l'état d'authentification de l'utilisateur.
* **`src/api.js` :** Client HTTP centralisé basé sur `fetch` qui lit l'URL de l'API depuis la variable d'environnement `VITE_API_URL`, injecte automatiquement l'en-tête `Authorization: Bearer <token>` lorsqu'un utilisateur est connecté, et gère le parsing des réponses.
* **`src/hooks/` (Logique d'état réutilisable) :**
  * `useAuth.js` : Gère le cycle de vie de la session (connexion, stockage et suppression du jeton JWT, état connecté/déconnecté).
  * `useAuthors.js` : Gère le chargement asynchrone de la liste des auteurs, les états de chargement/erreur, et le rafraîchissement de l'interface après l'ajout d'un auteur.
* **`src/components/` (Interface utilisateur) :**
  * `AuthorList.jsx` : Affiche la liste des auteurs récupérés depuis l'API publique (`GET /biblio/api/authors`).
  * `LoginForm.jsx` : Formulaire d'authentification permettant d'obtenir un jeton JWT auprès de `/biblio/api/auth/login`.
  * `AuthorForm.jsx` & `Field.jsx` : Formulaire protégé réservé aux utilisateurs authentifiés pour ajouter un nouvel auteur (`POST /biblio/api/authors`), couplé à `src/validation.js` pour contrôler les saisies côté client avant tout appel réseau.

---

## 3. Fonctionnement des `Dockerfile` et des 3 Services Conteneurisés

Dans cette architecture à 3 conteneurs orchestrée par `docker-compose.yml`, chaque brique dispose de sa propre stratégie de construction et d'exécution :

### 1. Service Back-end (`p06-biblio/Dockerfile`)
* **Image de base (`FROM node:22-alpine`) :** Utilise une distribution Linux Alpine ultra-légère embarquant Node.js 22 pour réduire la taille de l'image finale.
* **Installation déterministe (`COPY package*.json ./` puis `RUN npm ci --omit=dev`) :** Copie d'abord uniquement les manifestes de dépendances afin d'exploiter le cache de couches Docker, et installe strictement les dépendances de production.
* **Exécution (`COPY . .` et `CMD ["node", "index.js"]`) :** Copie le code source de l'API dans `/app`, expose le port `3000` et démarre le serveur Express.

### 2. Service Front-end (`biblio-front/Dockerfile` — Build Multi-Stage)
Ce fichier utilise une construction en **deux étapes** (*multi-stage build*) pour optimiser la sécurité et les performances :
* **Étape 1 (`builder` avec `node:22-alpine`) :** Installe toutes les dépendances (`npm ci`), intègre l'URL de l'API (`VITE_API_URL`) au moment de la compilation, et exécute `npm run build` pour transformer le code React/JSX en fichiers statiques optimisés (`HTML`, `CSS`, `JS` minifiés) dans `/app/dist`.
* **Étape 2 (`production` avec `nginx:alpine`) :** Abandonne Node.js et le code source brut pour ne copier que le dossier compilé `dist/` vers le répertoire web de **Nginx** (`/usr/share/nginx/html`), produisant une image finale très légère et performante.

### 3. Service Base de données (`mongo:7` dans `docker-compose.yml`)
* **Image officielle sans `Dockerfile` personnalisé :** Le service `mongo` s'appuie directement sur l'image officielle `mongo:7` déclarée dans `docker-compose.yml` (aucun code applicatif n'étant compilé dedans).
* **Persistance et réseau interne :** Il monte un **volume nommé Docker** sur `/data/db` (garantissant que les utilisateurs et auteurs survivent à l'arrêt ou à la recréation des conteneurs) et communique avec le conteneur `api` via le réseau virtuel interne de Docker Compose sous le nom d'hôte `mongo`.