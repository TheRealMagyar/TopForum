## Jelenlegi verzió:

> V1.0.28

## Projekt létrehozása:

> Útmutató videó: folyamatban...

1. Hozz létre egy új projektet (npm init), majd telepítsd fel a packaget.

- **Installáció:**
  ```bash
  npm install topforum-api
  ```

2. Hozz létre egy _index.js_ nevű fileot és importáld be a packaget:

- **Importálás:**

  ```js
  // API importálása
  const client = require("topforum-api");
  ```

#

## Bejelentkezés:

1. A beállításoknál hozz létre a Dev fülnél egy új botot, a clientId-val és az apiKey-vel tudsz majd csatlakozni az apinkhoz.

2. A csatlakozást az importálás alá helyezd el.

- **Csatlakozás:**

```js
const clientId = "ide másold be a client id-t";
const apiKey = "ide másold be az api kulcsot";
client.login(clientId, apiKey);
```

#

## Esemény figyelők (listeners)

1. Az esemény figyelők aktiválódnak ha egy esemény létrejön, például valaki küldd egy üzenetet.

- **Esemény figyelő létrehozása:**

```js
//Példa egy üzeneteket figyelő listenerre.
client.event.addListener("message", async (message) => {
  //Listener típusa: message
  if (message.text == "teszt") {
    //Ha a chatre valaki beírja hogy teszt akkor kiírja consoleba: szia
    console.log("Szia.");
  }
});
```

| Típus   | Paraméterek       | Leírás                                                                                                                          |
| ------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| message | async (msg) => {} | A message listener egy async functiont kér be paraméterként amely tartalmat egy paraméter amely az üzenet adataival tér vissza. |

#

## Lekérdezések (querys)

1. A lekérdezések által adatokat nyerhetsz ki a szerverről.

### **Guild**:

1. A guild elérési útvonallal a forumról (townhall-ból) tudsz adatot lekérni.

| Útvonal       | Function                                        | Leírás                                                                                                             |
| ------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| guild.message | send(categoryId, roomId, text)                  | A függvényel lehet egy kategória szobájába üzenetet küldeni. Az első 3 paraméter megadása kötelező.                |
| guild.message | fetch(categoryId, roomId)                       | Az adott szobához tartozó legutobbi üzeneteket adja vissza növekvő sorrendben, azaz a legidősebb üzenet lesz elől. |
| guild.message | delete(categoryId, roomId, messageId)           | Törli az üzenetet.                                                                                                 |
| guild.message | edit(categoryId, roomId, messageId, newMessage) | A már elküldött üzenetet tudod vele frissíteni.                                                                    |

- **Példa üzenet küldésére:**
  ```js
  await client.guild.message.send(
    "67fa4af683b151f4b5f1d4d2", // categoryId
    "67fa4af683b151f4b5f1d4d3", // roomId
    `asd` // üzenet szövege
  );
  ```

#

### **User**

1. A user elérési útvonallal a felhasználók adatait kérheted ki.

| Útvonal | Function        | Leírás                                       |
| ------- | --------------- | -------------------------------------------- |
| user    | getById(userId) | Lekéri a felhasználó adatait userId alapján. |

- **Példa adat kikérésre:**

```js
const user = await client.user.getById(userId);
console.log(user);
```

```json
//Konzol tartalma:
{
  "userId": "67fa4e04547f8c6c36ff4a6b",
  "userName": "HouseMaster",
  "image": "http://cdn.topartiforum.eu/profile-images/example.jpg",
  "banner": "http://cdn.topartiforum.eu/banner-images/example.gif",
  "role": 2,
  "isBot": false,
  "bots": ["680b7461084d78cef20487a5", "680f589e8aa9eca6204cc1a3"],
  "bio": { "theme": "fern", "links": [] },
  "interests": ["sigma"],
  "banEnds": null,
  "muteEnds": null,
  "warns": []
}
```

### **Leaderboard**

1. A leaderboard elérési útvonallal a top felhasználók nevét és eredményét kérheted ki.

| Útvonal     | Function         | Leírás                                 |
| ----------- | ---------------- | -------------------------------------- |
| leaderboard | getXp(limit)     | Lekéri a top felhasználók XP szintjét. |
| leaderboard | getPoints(limit) | Lekéri a top felhasználók pontszámát.  |

- **Példa lekérdezésere:**

```js
const leaderboard = await client.leaderboard.getXp();
```

#

## Rate limit

Minden egyes lekérdezésen 1 másodperces rate limit van, kivéve: **message.delete()**, ezen NINCS rate limit.

#

## További példák:

- Bot lérehozása és egy egyszerű parancs létrehozása:

```js
// API importálása
const client = require("topforum-api");

// Bejelentkezés
client.login("clientId", "api-key");

// Listener hozzáadása az üzenetekhez
client.event.addListener("message", async (message) => {
  // prefix beállítása
  const prefix = "!";
  if (!message.text.startsWith(prefix)) return;

  //argaumentumok feldolgozása
  const args = message.text.slice(prefix.length).trim().split(/ +/);

  // Parancsok kezelése
  // 1. teszt parancs
  if (args[0].toLowerCase() == "teszt") {
    console.log(`Üzenet megkapva: ${message.text}`);
    console.log(`msg object:`, message);

    try {
      // Üzenet elküldése
      await client.guild.message.send(
        "67fa4af683b151f4b5f1d4d2", // categoryId
        "67fa4af683b151f4b5f1d4d3", // roomId
        `asd` // üzenet szövege
      );
      console.log("Üzenet sikeresen elküldve!");
    } catch (error) {
      console.error("Hiba:", error.message);
    }
  }
});
```

#

## Megjegyzések

- **Formátum:** Minden API végpont JSON formátumú kéréseket és válaszokat használ, hacsak másként nem jelezzük.
- **Hibakezelés:** Sikertelen válasz esetén a szerver HTTP hibakódot és üzenetet küld (pl. `{ "error": "Hibaüzenet" }`).
- **Jogosultságok:** Moderátori műveletekhez (pl. más felhasználótól származó üzenet törlése, felhasználó némítása) jogosultság szükséges, amit a szerver oldalon ellenőriznek.
- **Használat előtt:** Ellenőrizze a pontos paramétereket és a szükséges autentikációt.

> A dokumentáció változtatásának a jogát fenntartom, az API és a dokumentáció az emberek visszajelézse alapján fog törnénni.
