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

# Portok, amiket az app használ (Next.js: 3000, socket: pl. 4000)
EXPOSE 3000 4000

# Indítási parancs
CMD ["npm", "start"]