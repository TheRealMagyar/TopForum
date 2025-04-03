FROM node:20-alpine

WORKDIR /app

COPY package.json yarn.lock* package-lock.json* pnpm-lock.yaml* ./
RUN npm install

COPY . .

RUN npm run build

EXPOSE 3000 3002

# Indító szkript futtathatóvá tétele
RUN chmod +x start.sh

CMD ["node", "socketserver.js"]