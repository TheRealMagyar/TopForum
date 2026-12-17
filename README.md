# TopForum

Magyar közösségi fórum. Bejelentkezés után a **TownHall** a fő tér: kategóriák, szobák, élő üzenetek, csatolmányok, egyedi emojik, szavazások és moderátori szavazások. Mellette ott a **Tündér** (érdeklődés, véletlen párosítás, privát szoba), a ranglista, a fiók, a nyilvános profilok és az admin eszközök.

A felület magyar. A projekt címe a `src/app/layout.js` szerint **TopForum**.

Éles közösség: [topartiforum.eu](https://topartiforum.eu). Botot a [`topforum-api`](https://www.npmjs.com/package/topforum-api) csomaggal lehet írni; a használatát lejjebb a [Botok](#botok) rész írja le.

## Mit tud

| Oldal | Útvonal | Mit csinál |
| --- | --- | --- |
| Belépés | `/` | E-mail és jelszó. A bejelentkezett felhasználó a TownHallra kerül. |
| Regisztráció | `/register` | Meghívókód kell hozzá. A kód az `INVITE_CODE` környezeti változóból jön, vagy egyszer, véletlenül jön létre. |
| TownHall | `/townhall` | Kategóriák és szobák, üzenetek, szerkesztés, értékelés, csatolmány, emoji. |
| Tündér | `/tunder` | Érdeklődési címkék, véletlen másik tag, páros szoba. A lejárt szobákat az executer takarítja. |
| Ranglista | `/leaderboard` | XP és pontok. |
| Fiók | `/account` | Profil, bio és a **Dev** fül, ahol a botok készülnek. |
| Nyilvános profil | `/u/felhasználónév` | Név, profilkép, linkek. A Fern / Shapes téma csak ennek az oldalnak a háttere. |
| Admin | `/admin` | Karbantartás és felhasználók. Szerepek: `0` tag, `1` moderátor, `2` admin. |
| Kitiltás / karbantartás | `/banned`, `/maintenance` | Aktív ban vagy karbantartás idejére. |

A szobáknak típusa van: csevegés, zene, poszt, szavazás, napló, szabályzat, parlament. Egy szoba lehet megváltoztathatatlan, csak olvasható, vagy csak moderátor írhat bele. A moderáció figyelmeztet, némít és kitilt. A közösségi szavazás emojit fogadhat el, csatornát hozhat létre vagy törölhet, meghívókódot cserélhet, felhasználót tilthat, vagy alapra állíthatja a fórumot.

Ha a `SOCKET_HOST` üres, a TownHall néhány másodpercenként újra lekéri az üzeneteket. Ha a socket folyamat fut, a változások azonnal megjönnek.

## Felépítés

| Darab | Részlet |
| --- | --- |
| Alkalmazás | Next.js 15.1.6, App Router, React 19, JavaScript |
| Felület | Tailwind CSS, DaisyUI, Inter |
| Belépés | NextAuth, e-mail és jelszó, bcrypt |
| Adat | Postgres. A dokumentumok az `app_documents` táblában vannak, a fájlok MinIO-ban vagy az `app_files` táblában |
| Élő frissítés | Socket.IO, `socketserver.js`, alapból a **3002**-es port |
| Háttérmunka | `executer-server.js`, alapból a **3003**-as port: szavazások lezárása, Tündér-szobák és a karbantartás lejárata |
| Fájlok | MinIO, ha megvan a végpont és a kulcs. Különben Postgres |
| Bot SDK | [`topforum-api`](https://www.npmjs.com/package/topforum-api) az npm-en, a forrása ebben a repóban a `topforum-api/` mappában |

```
.
├── src/app/            oldalak, API-útvonalak, felület
├── src/models/         felhasználó, szoba, üzenet, szavazás, emoji
├── src/utils/          adatbázis, MinIO, auth, socket értesítés
├── socketserver.js     üzenet, szavazás, némítás, Tündér, online létszám
├── executer-server.js  lejáratok és szavazásfeloldás
├── exectuter-helper/   az executer segédjei
├── topforum-api/       a botcsomag forrása
├── Dockerfile
└── docker-compose.yml
```

Az API a `src/app/api/` alatt van: `auth`, `forum`, `tunder`, `user`, `dev`, `leaderboard`, `poll`, `admin`, `system`.

## Indítás

Node.js 20 vagy újabb, npm, és egy Postgres, amit a `DATABASE_URL` ér el.

```bash
npm install
npm run dev
```

A felület a [http://localhost:3000](http://localhost:3000) címen nyílik. Ez csak a Next.js alkalmazás. A csevegés lekérdezéssel akkor is megy, ha a socket nincs elindítva.

Éles indítás:

```bash
npm run build
npm start
```

A socket és az executer külön folyamat. Egy gépen a hármat együtt is lehet indítani:

```bash
npm run dev:stack      # fejlesztés
npm run start:stack    # a lefordított alkalmazással
npm run socket         # csak a socket
npm run executer       # csak az executer
```

### Pterodactyl

Node.js egg, telepítéskor `npm install`, a munkakönyvtár ez a repó. A webes alkalmazás és a két háttérfolyamat ugyanazt a Postgrest használja.

| Folyamat | Indítás | Kötelező környezeti változó |
| --- | --- | --- |
| Socket.IO | `node socketserver.js` | `CLIENT_URL` a webes eredet, például `https://topartiforum.eu`. `SOCKET_PORT` vagy `PORT`, alapból 3002 |
| Executer | `node executer-server.js` | `DATABASE_URL`. `EXECUTER_PORT` vagy `PORT`, alapból 3003 |

A webes alkalmazáson a `SOCKET_HOST` a socket gép neve. Ha üres, marad a lekérdezés.

### Környezeti változók

Titkot ne tegyél a repóba. A nevek a folyamat környezetéből jönnek.

| Változó | Hol | Mire |
| --- | --- | --- |
| `DATABASE_URL` | web, executer | Postgres kapcsolat |
| `NEXTAUTH_URL`, `NEXTAUTH_SECRET` | web | NextAuth. Élesben, ha a titok üres, a `CURSOR_APP_ID` alapján készül |
| `INVITE_CODE` | web | Regisztrációs meghívó. Ha megvan, ez írja felül a tárolt kódot. Ha nincs, egyszer készül egy véletlen |
| `ADMIN_PRIVATE_KEY` | web | Admin jogosultság |
| `SOCKET_HOST`, `SOCKET_PORT`, `SOCKET_USE_SSL` | web | A socket elérhetősége. A böngésző a `/api/runtime-config` útvonalról olvassa |
| `CLIENT_URL` | socket | Engedélyezett böngésző-eredet |
| `SOCKET_PORT` vagy `PORT` | socket | Figyelő port, alapból 3002 |
| `EXECUTER_PORT` vagy `PORT` | executer | Figyelő port, alapból 3003 |
| `MINIO_ENDPOINT` | web, executer | `host`, `host:port` vagy `http(s)://host:port`. A `MINIO_HOST` is jó |
| `MINIO_PORT`, `MINIO_USE_SSL` | web, executer | Akkor kell, ha a végpontban nincs port vagy séma |
| `MINIO_ACCESS_KEY`, `MINIO_SECRET_KEY` | web, executer | Ha ezek vagy a végpont hiányzik, a fájl Postgresbe kerül |
| `MINIO_BUCKET` | web, executer | Egy közös vödör. Üresen a `chat-attachments`, `profile-images`, `banners` és `emojis` nevek mennek |
| `MINIO_PUBLIC_URL` | web | A böngésző innen tölti a fájlt. Alapból a MinIO végpont. `/api/object`, ha a fájl az alkalmazáson keresztül jöjjön |

A socket a helyi `.env` fájlt is beolvassa, ha van. Azt se commitold.

Új vödör létrejöttekor a letöltés nyilvános, hogy a profilkép és a csatolmány megjelenjen. A profilkép legfeljebb 1 MB, a banner 5 MB, JPG, PNG vagy GIF.

### Docker

```bash
docker compose up --build
```

A kép Node 20-on épül, `npm run build` után `npm start` indul. A compose MinIO-t és Cloudflare-alagutat is leír. Helyben általában az `app` és a `minio` szolgáltatás kell, az alagút tokenjei nélkül.

## Botok

Egy fiókhoz legfeljebb **3 bot** tartozhat. A neve legfeljebb 14 karakter, és két bot neve nem egyezhet, a kis- és nagybetű sem számít. A bot szerepe `0`, tehát nem moderátor.

1. Lépj be, és nyisd meg a `/account?dev=true` oldalt.
2. Írd be a bot nevét, és hozd létre.
3. A válaszban egyszer megjelenik a **Client Id** (a bot `_id`-ja) és az **API-kulcs**. A kulcs utána csak hashként van tárolva. Ha elveszett, a Dev fülön az **Újragenerálás** ad újat, és a régit érvényteleníti.

A bot a HTTP API-t `clientID` + `apiKey` párossal hívja, süti nélkül. Botonként **1 kérés másodpercenként** a határ. A 429-es válasz `Retry-After: 1` fejlécet ad. Némított vagy kitiltott bot nem írhat.

### `topforum-api`

A közzétett csomag: [topforum-api](https://www.npmjs.com/package/topforum-api) (1.0.29, ISC, szerző: therealmagyar). Egy függősége van, a `socket.io-client`.

```bash
npm install topforum-api
```

A npm-en lévő 1.0.29 a [topartiforum.eu](https://topartiforum.eu) API-ját (`https://topartiforum.eu/api`) és a `https://socket.topartiforum.eu` socketet hívja. Ezek a `settings.js`-ben vannak beégetve.

Saját példányhoz a repó `topforum-api/` mappáját használd, és írd át a `topforum-api/settings.js` fájlt:

```js
const settings = {
  socketUrl: "http://localhost:3002",
  apiUrl: "http://localhost:3000/api",
};

module.exports = settings;
```

Utána `require("./topforum-api")`, vagy másold a mappát a bot projektjébe. A közzétett csomag címét kódból nem lehet felülírni.

```js
const client = require("topforum-api");

client.login("BOT_CLIENT_ID", "API_KULCS");

client.event.addListener("message", (message) => {
  console.log(message.sender, message.text);
});

await client.guild.message.send(kategoriaId, szobaId, "Szia a TownHallból.");
const uzenetek = await client.guild.message.fetch(kategoriaId, szobaId);
const user = await client.user.getById(userId);
const xp = await client.leaderboard.getXp(10);
const pontok = await client.leaderboard.getPoints(10);
```

`login` nélkül a metódusok hibát dobnak: először `client.login(clientId, apiKey)`.

| Hívás | Mit csinál |
| --- | --- |
| `client.login(clientId, apiKey)` | Elmenti a kulcsot, és csatlakozik a socketre |
| `client.guild.message.send(categoryId, roomId, text, attachment?)` | Üzenet. `text` vagy `attachment` kell. Sikerkor naplóz, nem ad vissza tárgyat |
| `client.guild.message.edit(categoryId, roomId, messageId, text, attachment?)` | Saját üzenet módosítása. Szintén naplóz |
| `client.guild.message.delete(categoryId, roomId, messageId)` | Üzenet törlése |
| `client.guild.message.fetch(categoryId, roomId)` | A szoba üzenetei, JSON, hiba esetén `[]` |
| `client.user.getById(userId)` | Név, kép, banner, szerep, bio, érdeklődés, ban, némítás, figyelmeztetések |
| `client.leaderboard.getXp(limit = 10)` | XP-lista, legfeljebb 50 |
| `client.leaderboard.getPoints(limit = 10)` | Pontlista, legfeljebb 50 |
| `client.event.addListener(esemeny, callback)` | Socket-esemény. A callback végére a kliens is bekerül |
| `client.event.removeListener` / `removeAllListeners` / `disconnect` | Leiratkozás és bontás |

A socket eseményei:

| Esemény | Tartalom |
| --- | --- |
| `message` | Új TownHall-üzenet: `text`, `sender`, `userId`, `roomId`, `categoryId`, `_id`, `attachments`, `image`, `banner` |
| `update-message` | Szerkesztett üzenet |
| `onlineUsers` | Az éppen csatlakozott socketek száma |
| `new-poll` | Új parlamenti szavazás |
| `new-modVote` | Új moderátori szavazás |
| `tunder-message` | Tündér-üzenet |
| `new-match` | Új Tündér-szoba |
| `userMuted` | `{ userId, muteEnds }` |
| `logout` | Minden kliens kijelentkeztetése |

A csomagban további fetch-fájlok vannak (szoba, emoji, ban, bio), de a kliensobjektum ezeket még nem köti ki. Ami a táblázatban nincs, az a jelenlegi 1.0.29-ből nem hívható.

## Licenc

A Next.js alkalmazás a `package.json` szerint privát. A `topforum-api` ISC.
