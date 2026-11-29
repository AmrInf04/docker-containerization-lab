# Lancer toute l'application avec Docker

Arborescence attendue :
```
projet/
  docker-compose.yml
  .env                 (copie de .env.example, avec votre JWT_SECRET)
  p06-biblio/          (back-end, avec son Dockerfile)
  biblio-front/        (front-end, avec son Dockerfile)
```

```bash
docker compose up --build        # premier lancement (ajouter -d pour lancer en arrière-plan)
docker compose down              # arrêter (les données sont conservées)
docker compose down -v           # arrêter ET supprimer les données MongoDB
docker compose logs -f api       # voir les logs de l'API
```
Front : http://localhost:8080
API   : http://localhost:3000/biblio/api/authors
