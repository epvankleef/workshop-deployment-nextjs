# Reactietijd-race

Een klein spel om deployment mee te oefenen. Wacht tot het vlak groen wordt en tik zo snel als je kunt. Je tijd komt in een top 10 die in een MySQL-database staat.

Onderaan de pagina staat een statusbalk met de versie, de server en of de database bereikbaar is. Zo zie je direct of je deploy gelukt is.

Gebouwd met Next.js 16 en MySQL (werkt ook met MariaDB).

## Deployen op Plesk

Je hebt nodig: een domein in Plesk met de **Node.js**-extensie, en Node.js **20.9 of hoger**.

### 1. Database aanmaken

1. Ga in Plesk naar **Websites & Domains → Databases → Add Database**.
2. Kies een databasenaam, een gebruikersnaam en een wachtwoord. Schrijf ze op **precies zoals Plesk ze toont**: Plesk zet er soms een voorvoegsel voor, zoals `klas1_`.
3. Klik bij de nieuwe database op **phpMyAdmin** en open het tabblad **SQL**. Plak de inhoud van [`schema.sql`](schema.sql) erin en klik op **Starten**. Dat maakt de tabel `scores` aan.

### 2. Code op de server zetten

Kies één van deze twee manieren:

- **Met Git (aanbevolen):** ga naar **Git**, kies **Remote Git hosting** en vul de URL van deze repo in. Laat Plesk deployen naar `httpdocs`.
- **Met de File Manager:** download deze repo als zip (**Code → Download ZIP**), upload die naar `httpdocs` en pak hem daar uit. De zip maakt een extra map `workshop-deployment-nextjs-main` aan: verplaats de inhoud daarvan naar `httpdocs`, zodat `server.js` direct in `httpdocs` staat.

Upload nooit de mappen `node_modules` en `.next` of een `.env.local`-bestand.

### 3. Node.js instellen (tabblad Dashboard)

Ga naar **Node.js** bij je domein. Klik op het tabblad **Dashboard** op het potloodje achter elke instelling en vul in:

| Instelling | Waarde |
| --- | --- |
| Node.js Version | 20.9 of hoger |
| Document Root | `/httpdocs/public` |
| Application Mode | `production` |
| Application Root | `/httpdocs` |
| Application Startup File | `server.js` (let op: standaard staat hier `app.js`) |

Start de app nog niet.

### 4. Databasegegevens invullen (tabblad Environment)

Ga naar het tabblad **Environment** en vul de gegevens uit stap 1 in.

Bij **Environment variables** (klik op **Add one more** voor een extra regel):

| Naam | Voorbeeld |
| --- | --- |
| `DB_HOST` | `localhost` |
| `DB_PORT` | `3306` |
| `DB_USER` | jouw databasegebruiker |
| `DB_NAME` | jouw databasenaam |

Bij **Secrets**:

| Naam | Voorbeeld |
| --- | --- |
| `DB_PASSWORD` | jouw wachtwoord |

Een secret wordt versleuteld bewaard en is daarna voor niemand meer te zien. Daarom hoort een wachtwoord hier en niet bij de gewone variabelen. Klik op **Save**.

### 5. Installeren en bouwen (tabblad Run Node.js commands)

Ga naar het tabblad **Run Node.js commands**. Achter `npm` kies of typ je een commando en klik je op ▷:

1. `install`: haalt alle onderdelen op die de app nodig heeft. Wacht tot dit klaar is.
2. `run build`: maakt de snelle productieversie van de app. Wacht tot dit klaar is.

Onder het invulveld zie je de uitvoer. Staat daar een fout? Lees die eerst voordat je verdergaat.

### 6. Starten (tabblad Dashboard)

1. Ga terug naar het tabblad **Dashboard** en klik op **Enable Node.js**.
2. Klik op **Restart App**, ook als de status al **Running** is.
3. Open je domein via **Application URL**. Onderaan moet een groen bolletje staan met **database verbonden**.

## Een nieuwe versie deployen

Zo laat je zien dat een update echt live gaat:

1. Verhoog `version` in `package.json`, bijvoorbeeld van `1.0.0` naar `1.1.0`.
2. Zet de nieuwe code op de server (bij Git: **Pull updates**).
3. Tabblad **Run Node.js commands**: voer `run build` uit.
4. Tabblad **Dashboard**: herstart de app (**Restart App**).
5. Ververs de pagina: de statusbalk toont de nieuwe versie.

Heb je een nieuwe dependency toegevoegd aan `package.json`? Voer dan vóór `run build` ook `install` uit.

## Problemen oplossen

| Wat je ziet | Oorzaak |
| --- | --- |
| `database niet bereikbaar (ER_NO_SUCH_TABLE)` | `schema.sql` is niet geïmporteerd (stap 1). |
| `database niet bereikbaar (ER_ACCESS_DENIED_ERROR)` | `DB_USER` of het secret `DB_PASSWORD` klopt niet. |
| `database niet bereikbaar (ER_BAD_DB_ERROR)` | `DB_NAME` klopt niet. Let op het voorvoegsel dat Plesk toevoegt. |
| `database niet bereikbaar (ER_DBACCESS_DENIED_ERROR)` | De gebruiker hoort niet bij deze database. Koppel hem in Plesk aan de database. |
| `database niet bereikbaar (ECONNREFUSED)`, `ENOTFOUND` of `ETIMEDOUT` | `DB_HOST` of `DB_PORT` klopt niet, of de database draait niet. |
| Foutpagina of de app start niet | Controleer of **Application Startup File** op `server.js` staat (niet `app.js`), of `run build` gelukt is en of de Node.js-versie 20.9 of hoger is. Kijk ook bij **Logs** van je domein. |
| Wijzigingen zijn niet zichtbaar | Na nieuwe code altijd opnieuw `run build` en daarna **Restart App**. |

## Top 10 leegmaken

Begin je met een nieuwe klas? Voer dan in phpMyAdmin dit uit:

```sql
TRUNCATE scores;
```

Staat er een ongepaste bijnaam in de lijst? Verwijder alleen die:

```sql
DELETE FROM scores WHERE naam = 'bijnaam';
```

## Lokaal draaien

1. Kopieer `.env.example` naar `.env.local` en vul je lokale databasegegevens in.
2. Importeer `schema.sql` in je lokale database.
3. Draai `npm install` en daarna `npm run dev`.
4. Open http://localhost:3000.

De tests draai je met `npm test`.
