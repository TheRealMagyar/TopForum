# Alapkép Node.js 20-ra
FROM node:20-alpine

# Munkakönyvtár
WORKDIR /app

# Függőségek másolása és telepítése
COPY package.json yarn.lock* package-lock.json* pnpm-lock.yaml* ./
RUN npm install

# concurrently telepítése globálisan vagy lokálisan (attól függően, hogy a package.json-ban benne van-e)
RUN npm install -g concurrently || npm install concurrently

# Teljes projekt másolása
COPY . .

# Next.js build (éles környezetben szükséges)
RUN npm run build

# Portok, amiket az app használ (web: 3000, socket: 3002, executor: 3003)
EXPOSE 3000 3002 3003

# Indítási parancs: egyszerre indítja a Next.js-t, a socket szervert és az executer szervert
CMD ["npm", "run", "start"]