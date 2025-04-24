### 1. Törlés: Szoba törlése

- **Endpoint:** `DELETE /api/forum/rooms/delete/:roomId`
- **Leírás:** Törli a megadott azonosítójú fórumszobát.
- **Paraméterek:**
  - `roomId` (path): A törlendő szoba azonosítója.
- **Válasz példa:**
  ```json
  { "message": "Szoba sikeresen törölve" }
  ```

#

### 2. Szoba átnevezése

- **Endpoint:** `POST /api/forum/rooms/change/:roomId/name`
- **Leírás:** Átnevezi a megadott azonosítójú fórumszobát.
- **Paraméterek:**
  - `roomId` (path): A szoba azonosítója.
  - `newRoomName` (body): Az új szoba neve.
- **Példa kérés:**
  ```json
  { "newRoomName": "Új Szoba Neve" }
  ```
- **Válasz:** JSON objektum üzenettel.

#

### 3. Szoba létrehozása

- **Endpoint:** `POST /api/forum/rooms/create`
- **Leírás:** Új fórumszobát hoz létre.
- **Paraméterek:**
  - `categoryId` (body): A kategória azonosítója.
  - `roomName` (body): A szoba neve.
  - `roomTypes` (body): A szoba típusai.
- **Példa kérés:**
  ```json
  { "categoryId": "cat123", "roomName": "Új Szoba", "roomTypes": ["public"] }
  ```
- **Válasz:** JSON objektum üzenettel.

#

### 4. Kategóriák lekérése

- **Endpoint:** `GET /api/forum/categories/get`
- **Leírás:** Lekéri az összes kategóriát és a hozzájuk tartozó szobákat.
- **Válasz példa:**
  ```json
  [
    {
      "id": "cat123",
      "name": "Kategória",
      "rooms": [{ "id": "room123", "name": "Szoba" }]
    }
  ]
  ```

#

### 5. Üzenet küldése

- **Endpoint:** `POST /api/forum/messages/create`
- **Leírás:** Új üzenetet küld egy fórumszobába.
- **Paraméterek:**
  - `categoryId` (body): A kategória azonosítója.
  - `roomId` (body): A szoba azonosítója.
  - `sender` (body): Az üzenet küldője.
  - `userId` (body): A felhasználó azonosítója.
  - `text` (body): Az üzenet szövege.
  - `attachment` (body, opcionális): Csatolt fájl.
- **Példa kérés:**
  ```json
  {
    "categoryId": "cat123",
    "roomId": "room123",
    "sender": "Felhasználó",
    "userId": "user123",
    "text": "Helló!"
  }
  ```
- **Válasz:** Szöveges válasz (pl. sikeres küldés esetén).

#

### 6. Üzenetek lekérése

- **Endpoint:** `GET /api/forum/messages/get`
- **Leírás:** Lekéri egy fórumszoba üzeneteit.
- **Paraméterek:**
  - `categoryId` (query): A kategória azonosítója.
  - `roomId` (query): A szoba azonosítója.
- **Válasz példa:**
  ```json
  [{ "id": "msg123", "text": "Helló!", "sender": "Felhasználó" }]
  ```

#

### 7. Üzenetek lapozása

- **Endpoint:** `GET /api/forum/messages/getscroll`
- **Leírás:** Régebbi üzeneteket kér le egy fórumszobából (lapozáshoz).
- **Paraméterek:**
  - `categoryId` (query): A kategória azonosítója.
  - `roomId` (query): A szoba azonosítója.
  - `lastMessageDate` (query, opcionális): Az utolsó üzenet dátuma.
- **Válasz:** JSON objektum az üzenetek listájával.

#

### 8. Üzenet törlése

- **Endpoint:** `DELETE /api/forum/actions/delete-message`
- **Leírás:** Törli a megadott üzenetet (moderátori jogosultság szükséges).
- **Paraméterek:**
  - `categoryId` (body): A kategória azonosítója.
  - `roomId` (body): A szoba azonosítója.
  - `messageId` (body): Az üzenet azonosítója.
- **Válasz:** JSON vagy szöveges válasz.

#

### 9. Üzenet módosítása

- **Endpoint:** `PUT /api/forum/messages/change`
- **Leírás:** Módosít egy meglévő üzenetet.
- **Paraméterek:**
  - `categoryId` (body): A kategória azonosítója.
  - `roomId` (body): A szoba azonosítója.
  - `messageId` (body): Az üzenet azonosítója.
  - `text` (body): Az új szöveg.
  - `attachment` (body, opcionális): Új csatolmány.
- **Válasz:** JSON objektum sikerességet vagy hibát jelző üzenettel.

#

## Moderátori műveletek API végpontok

### 1. Moderátori szavazás létrehozása

- **Endpoint:** `POST /api/system/createVote`
- **Leírás:** Moderátori szavazást hoz létre.
- **Paraméterek:**
  - `voteData` (body): Szavazás adatai (pl. creatorId, type, yes, no, startingDate, endingDate).
- **Példa kérés:**
  ```json
  {
    "creatorId": "user123",
    "type": "election",
    "yes": ["user456"],
    "no": ["user789"],
    "startingDate": "2025-04-23T12:00:00Z",
    "endingDate": "2025-04-30T12:00:00Z"
  }
  ```
- **Válasz:** JSON objektum a létrehozott szavazás adataival.

#

### 2. Moderátori szavazások lekérése

- **Endpoint:** `GET /api/system/getVotes`
- **Leírás:** Lekéri a moderátori szavazásokat.
- **Paraméterek:**
  - `limit` (query): A lekért szavazások maximális száma.
  - `lastDate` (query, opcionális): Az utolsó szavazás dátuma.
- **Válasz:** JSON objektum a szavazások listájával.

#

### 3. Szavazat leadása

- **Endpoint:** `PUT /api/system/submitVote/:voteId`
- **Leírás:** Szavazat leadása egy moderátori szavazáson.
- **Paraméterek:**
  - `voteId` (path): A szavazás azonosítója.
  - `userId` (body): A szavazó felhasználó azonosítója.
  - `voteType` (body): Szavazat típusa ("yes" vagy "no").
- **Válasz:** JSON objektum a frissített szavazás adataival.

#

### 4. Felhasználó némítása

- **Endpoint:** `PUT /api/forum/actions/mute`
- **Leírás:** Felhasználó némítása adott időtartamra (moderátori jogosultság szükséges).
- **Paraméterek:**
  - `userId` (body): A némítandó felhasználó azonosítója.
  - `muteDuration` (body): A némítás időtartama.
- **Válasz:** JSON vagy szöveges válasz.

#

### 5. Felhasználó büntetéseinek lekérése

- **Endpoint:** `GET /api/forum/actions/getPunishments`
- **Leírás:** Lekéri egy felhasználó büntetéseit.
- **Paraméterek:**
  - `userId` (query): A felhasználó azonosítója.
- **Válasz:** JSON objektum a büntetések listájával.

#

### 6. Felhasználó kitiltása

- **Endpoint:** `PUT /api/forum/actions/ban`
- **Leírás:** Felhasználó kitiltása adott időtartamra (moderátori jogosultság szükséges).
- **Paraméterek:**
  - `userId` (body): A kitiltandó felhasználó azonosítója.
  - `banDuration` (body): A kitiltás időtartama.
- **Válasz:** JSON objektum sikerességet vagy hibát jelző üzenettel.

#

### 7. Aktív szavazások száma

- **Endpoint:** `GET /api/system/getActiveVotes`
- **Leírás:** Lekéri az aktív moderátori szavazások számát.
- **Válasz példa:**
  ```json
  { "count": 3 }
  ```

#

## Autentikáció API végpont

### 1. Munkamenet frissítése

- **Endpoint:** `GET /api/auth/refresh`
- **Leírás:** Frissíti a felhasználói munkamenetet.
- **Válasz példa:**
  ```json
  { "user": { "id": "user123", "name": "Felhasználó" } }
  ```

#

## Felhasználói műveletek API végpontok

### 1. Kitiltási státusz lekérése

- **Endpoint:** `GET /api/user/getUserBanStatus`
- **Leírás:** Lekéri egy felhasználó kitiltási státuszát.
- **Paraméterek:**
  - `userId` (query): A felhasználó azonosítója.
- **Válasz példa:**
  ```json
  {
    "userName": "Felhasználó",
    "banEnds": "2025-05-01T12:00:00Z",
    "_id": "user123"
  }
  ```

#

### 2. Összes felhasználó lekérése

- **Endpoint:** `GET /api/user/getAll`
- **Leírás:** Lekéri az összes felhasználó adatait.
- **Válasz:** JSON objektum a felhasználók listájával.

#

### 3. Felhasználó adatainak frissítése

- **Endpoint:** `PATCH /api/user/:userId`
- **Leírás:** Frissíti egy felhasználó adatait.
- **Paraméterek:**
  - `userId` (path): A felhasználó azonosítója.
  - `action` (body): A végrehajtandó művelet.
- **Válasz:** JSON objektum a frissített adatokkal.

#

### 4. Felhasználó pontjainak lekérése

- **Endpoint:** `POST /api/leaderboard/points/get`
- **Leírás:** Lekéri egy felhasználó pontjait.
- **Paraméterek:**
  - `userId` (body): A felhasználó azonosítója.
- **Válasz példa:**
  ```json
  { "user": { "id": "user123", "points": 100 }, "message": "Sikeres lekérés" }
  ```

#

### 5. Top pontszerzők lekérése

- **Endpoint:** `GET /api/leaderboard/topUsersByPoints`
- **Leírás:** Lekéri a legtöbb ponttal rendelkező felhasználók ranglistáját.
- **Válasz példa:**
  ```json
  {
    "users": [{ "id": "user123", "points": 100 }],
    "message": "Sikeres lekérés"
  }
  ```

#

### 6. Felhasználó alapvető adatainak lekérése

- **Endpoint:** `GET /api/user/getUserInfo`
- **Leírás:** Lekéri egy felhasználó alapvető adatait.
- **Paraméterek:**
  - `userId` (query): A felhasználó azonosítója.
- **Válasz példa:**
  ```json
  { "userName": "Felhasználó", "image": "url", "banner": "url", "role": "user" }
  ```

#

### 7. Felhasználó bio adatainak lekérése

- **Endpoint:** `GET /api/user/bio/get`
- **Leírás:** Lekéri egy felhasználó bio adatait felhasználónév alapján.
- **Paraméterek:**
  - `username` (query): A felhasználó neve.
- **Válasz példa:**
  ```json
  {
    "name": "Felhasználó",
    "image": "url",
    "bio": { "links": [], "theme": "dark" }
  }
  ```

#

### 8. Felhasználó bio adatainak mentése

- **Endpoint:** `POST /api/user/bio`
- **Leírás:** Menti a felhasználó bio adatait.
- **Paraméterek:**
  - `links` (body, opcionális): Linkek listája.
  - `theme` (body, opcionális): Téma beállítás.
- **Példa kérés:**
  ```json
  { "links": ["https://example.com"], "theme": "dark" }
  ```
- **Válasz:** JSON objektum a mentett adatokkal.

#

### 9. Top XP-s felhasználók lekérése

- **Endpoint:** `GET /api/leaderboard/topUsersByXP`
- **Leírás:** Lekéri a legtöbb XP-vel rendelkező felhasználók ranglistáját.
- **Válasz példa:**
  ```json
  { "success": true, "users": [{ "id": "user123", "xp": 500 }] }
  ```

#

### 10. Felhasználó XP-jének lekérése

- **Endpoint:** `POST /api/leaderboard/xp/get`
- **Leírás:** Lekéri egy felhasználó XP-jét.
- **Paraméterek:**
  - `userId` (body): A felhasználó azonosítója.
- **Válasz példa:**
  ```json
  {
    "success": true,
    "user": { "id": "user123", "xp": 500 },
    "message": "Sikeres lekérés"
  }
  ```

#

## Emoji kezelés API végpont

### 1. Elérhető emojik lekérése

- **Endpoint:** `GET /api/system/emoji`
- **Leírás:** Lekéri az elérhető emojikat.
- **Válasz példa:**
  ```json
  { "emojis": ["😊", "👍"] }
  ```

#

## Webhook integrációk

> **Megjegyzés:** Webhook integrációkhoz lásd a külön dokumentációt vagy kérje a rendszergazdától a részleteket.

#

## Megjegyzések

- **Formátum:** Minden API végpont JSON formátumú kéréseket és válaszokat használ, hacsak másként nem jelezzük.
- **Hibakezelés:** Sikertelen válasz esetén a szerver HTTP hibakódot és üzenetet küld (pl. `{ "error": "Hibaüzenet" }`).
- **Jogosultságok:** Moderátori műveletekhez (pl. üzenet törlés, felhasználó némítása) jogosultság szükséges, amit a szerver oldalon ellenőriznek.
- **Használat előtt:** Ellenőrizze a pontos paramétereket és a szükséges autentikációt (pl. session cookie-kat).
