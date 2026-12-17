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

**Requirements:** Node.js 20+, npm, and Postgres (`DATABASE_URL`). Uploads use MinIO when it is configured and Postgres otherwise.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). That starts the Next.js app on port **3000**. Chat still works by refetching. For live updates, start the socket process and set `SOCKET_HOST`.

```bash
npm run build
npm start
```

Optional processes, meant to run on their own hosts (for example a Pterodactyl Node egg):

```bash
npm run socket      # node socketserver.js
npm run executer    # node executer-server.js
```

### Pterodactyl

Use a Node.js egg, set the install step to `npm install`, and point the working directory at this repo.

| Process | Start command | Required env |
| --- | --- | --- |
| Socket.IO | `node socketserver.js` | `CLIENT_URL` (allowed web origin), `SOCKET_PORT` or `PORT` (default 3002) |
| Executer | `node executer-server.js` | `DATABASE_URL` (same Postgres as the web app), `EXECUTER_PORT` or `PORT` (default 3003) |

Then set the web app's `SOCKET_HOST` to the socket service hostname. Leave `SOCKET_HOST` empty to keep the polling fallback.

### Environment

Do not commit real secrets. Names below are read from the process environment.

| Variable | Where | Used for |
| --- | --- | --- |
| `DATABASE_URL` | Web app, executer | Postgres connection string |
| `NEXTAUTH_URL` / `NEXTAUTH_SECRET` | Web app | NextAuth. If the secret is unset in production, it is derived from `CURSOR_APP_ID` |
| `INVITE_CODE` | Web app | Registration invite. When set, it replaces the code stored in the database. When unset, a random code is created once |
| `ADMIN_PRIVATE_KEY` | Web app | Admin promotion |
| `SOCKET_HOST` / `SOCKET_PORT` / `SOCKET_USE_SSL` | Web app | Where to reach the socket process. The browser reads these from `/api/runtime-config` |
| `CLIENT_URL` | Socket server | Allowed browser origin for Socket.IO and CORS |
| `SOCKET_PORT` or `PORT` | Socket server | Listen port (default 3002) |
| `EXECUTER_PORT` or `PORT` | Executer | Listen port (default 3003) |
| `MINIO_ENDPOINT` | Web app, executer | MinIO host, `host:port`, or `http(s)://host:port`. `MINIO_HOST` is accepted as an alias |
| `MINIO_PORT` / `MINIO_USE_SSL` | Web app, executer | Used when the endpoint has no port or scheme |
| `MINIO_ACCESS_KEY` / `MINIO_SECRET_KEY` | Web app, executer | MinIO credentials. If these or the endpoint are missing, uploads are stored in Postgres |
| `MINIO_BUCKET` | Web app, executer | Optional single bucket. Otherwise the app uses `chat-attachments`, `profile-images`, `banners`, and `emojis` |
| `MINIO_PUBLIC_URL` | Web app | Browser-facing base URL for uploaded objects. Defaults to the endpoint. Use `/api/object` when the browser should load files through the app |

The socket server loads a local `.env` via `dotenv` when that file exists. Do not commit it.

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
