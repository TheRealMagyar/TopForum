# Alapkép Node.js 20-ra
FROM node:20-alpine

# Munkakönyvtár
WORKDIR /app

# Függőségek másolása és telepítése
COPY package.json yarn.lock* package-lock.json* pnpm-lock.yaml* ./
RUN npm install

# Teljes projekt másolása
COPY . .

# Next.js build (ha kell, ha nem, ezt kihagyhatod)
RUN npm run build
RUN node socket-server

# Portok, amiket az app használ (web: 3000, socket: 3002, executor: 3003)
EXPOSE 3000 3002 3003

# Indítási parancs
CMD ["npm", "start"]