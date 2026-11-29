FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production

# Les dépendances d'abord : cette couche est mise en cache tant que package*.json ne change pas
COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

USER node
EXPOSE 3000
CMD ["node", "index.js"]
