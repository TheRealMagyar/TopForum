# TopForum

Real-time community forum used in production at [topartiforum.eu](https://topartiforum.eu). After sign-in, members land in **TownHall**: categories and rooms with live messages, attachments, custom emojis, polls, and moderator votes. The app also includes **Tündér** (interest tags, random matching, and private chats), a **leaderboard**, account/profile pages, admin tools, and a download page for installing the site as a PWA.

The UI is primarily Hungarian. Metadata in `src/app/layout.js` titles the project **TopForum** (by HouseMaster).

A companion bot can talk to this forum through the `topforum-api` client in this repo (user accounts may be bots, with `apiKey` / `isBot` on the user model). That bot is a separate project, not this codebase.

## What it does

- **Auth:** email/password login and registration via [NextAuth](https://next-auth.js.org/) credentials. `/` is the login page; authenticated users are sent to `/townhall`. Invite-code login exists in the UI as commented-out code.
- **TownHall (`/townhall`):** category/room sidebar and a message panel, kept in sync over Socket.IO. Rooms have types and a post timeout. Messages support edits, ratings, attachments, and approved custom emojis.
- **Tündér (`/tunder`):** users set interests, browse a random other user, and chat in matched rooms that expire (cleaned up by the executer process).
- **Leaderboard (`/leaderboard`):** XP and points.
- **Account (`/account`) and profiles (`/u/...`):** user settings and public profile pages (bio, theme, images).
- **Admin (`/admin`):** staff tools. Roles on the user model: `0` member, `1` mod, `2` admin.
- **Moderation:** warns, mutes, bans, plus community votes that can approve/reject emojis, create/delete channels, change the invite code, ban a user, or reset the forum.
- **Maintenance:** a system flag with an end time; the executer clears it when it expires. There is a `/maintenance` page.
- **Lakeview (`/lakeview/feed`, `/lakeview/user`):** extra feed/user routes (not linked from the main navbar).
- **Download (`/download`):** prompts to install the site as a PWA.

## Stack

| Piece | Details |
| --- | --- |
| App | [Next.js](https://nextjs.org/) 15.1.6 (App Router under `src/app`), React 19 |
| Language | JavaScript (`.js` + `jsconfig.json`) |
| UI | Tailwind CSS, DaisyUI, Inter font |
| Auth | NextAuth credentials |
| Database | MongoDB via Mongoose (`src/models`) |
| Realtime | Socket.IO + Express in `socketserver.js` (port **3002**) |
| Background jobs | Express process in `executer-server.js` (port **3003**) |
| Files | MinIO (`minio` npm package) |
| PWA | `next-pwa` (currently **disabled** in `next.config.mjs`) |
| Native | Capacitor 7 (iOS packages present) |
| Bot SDK | `topforum-api/` (Socket.IO client; login with `clientId` + `apiKey`) |

`npm run dev` / `npm start` run three processes together via `concurrently`: Next.js, the socket server, and the executer.

## Repository layout

```
.
├── src/app/            Next.js routes, API routes, UI components
├── src/models/         Mongoose models (user, room, message, poll, votes, …)
├── src/utils/          DB, MinIO, session/route guards, fetch helpers
├── src/app/env.js      Frontend connection settings (URLs, MinIO, socket)
├── socketserver.js     Socket.IO: messages, polls, votes, mutes, Tündér matches, online count
├── executer-server.js  Resolves votes; expires Tündér rooms; ends maintenance
├── exectuter-helper/   Scripts used by the executer (channels, emojis, bans, forum reset)
├── topforum-api/       Bot/client library for the HTTP + socket API
├── Dockerfile          Node 20 Alpine; `npm install`, `npm run build`, `npm start`
└── docker-compose.yml  App + MinIO + Cloudflare tunnels (production-oriented)
```

API routes live under `src/app/api/` (`auth`, `forum`, `tunder`, `user`, `leaderboard`, `poll`, `admin`, `system`, …).

## Running locally

**Requirements:** Node.js 20 (see the Dockerfile), npm, and a MongoDB instance the app can reach. MinIO is needed for uploads.

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000). That command starts:

1. Next.js on port **3000**
2. `socketserver.js` on port **3002**
3. `executer-server.js` on port **3003** (override with `EXECUTER_PORT`)

Production-style run:

```bash
npm run build
npm start
```

Lint:

```bash
npm run lint
```

### Frontend config

`src/app/env.js` tells the browser how to reach the backend (NextAuth URL, client URL, socket host/port/SSL, MinIO host). For local work, point `CLIENT_URL` at `http://localhost:3000` and the socket at `localhost:3002` with SSL off. The checked-in values target production (`topartiforum.eu` / `socket.topartiforum.eu`).

### Server environment

The Next.js app, socket server, and Docker setup expect variables such as:

| Variable | Used for |
| --- | --- |
| `NEXTAUTH_URL` / `NEXTAUTH_SECRET` | NextAuth |
| `CLIENT_URL` / `CLIENT_USE_SSL` | CORS and client origin |
| `SOCKET_HOST` / `SOCKET_PORT` / `SOCKET_USE_SSL` | Socket.IO |
| `EXECUTER_PORT` | Executer process (default 3003) |
| `MINIO_HOST` / `MINIO_PORT` / `MINIO_USE_SSL` / `MINIO_ACCESS_KEY` / `MINIO_SECRET_KEY` | Object storage |
| `USER` / `PASSWORD` | Database credentials in Docker |
| `ADMIN_PRIVATE_KEY` | Admin login |

Do not commit real secrets. The socket server loads `.env` via `dotenv`.

### Docker

```bash
docker compose up --build
```

The image builds with Node 20, runs `npm run build`, and `CMD` is `npm start`. Compose also starts MinIO and Cloudflare tunnel sidecars aimed at production hostnames. For a local-only stack you typically want the `app` (and maybe `minio`) services, not the tunnel tokens.

## Bot client (`topforum-api`)

Package name `topforum-api` (v1.0.28). After `client.login(clientId, apiKey)` it can:

- send / edit / delete / fetch TownHall messages
- look up a user by id
- read XP and points leaderboards

Socket and HTTP base URLs are in `topforum-api/settings.js`.

## License

`package.json` marks the Next app as private. `topforum-api` is ISC.
