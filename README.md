# Reactietijd-race

Een klein spel om deployment mee te oefenen. Wacht tot het vlak groen wordt en tik zo snel als je kunt. Je tijd komt in een top 10 die in een MySQL-database staat.

Onderaan de pagina staat een statusbalk met de versie, de server en of de database bereikbaar is. Zo zie je direct of je deploy gelukt is.

Gebouwd met Next.js 16 en MySQL (werkt ook met MariaDB).

## Deployen op Plesk

Je hebt nodig: een domein in Plesk met de **Node.js**-extensie, en Node.js **20.9 of hoger**.

### 1. Database aanmaken

1. Ga in Plesk naar **Websites & Domains → Databases → Add Database**.
2. Kies een databasenaam, een gebruikersnaam en een wachtwoord. Schrijf ze op.
3. Klik bij de nieuwe database op **phpMyAdmin**, ga naar **Importeren** en kies het bestand `schema.sql` uit deze repo. Dat maakt de tabel `scores` aan.

### 2. Code op de server zetten

Kies één van deze twee manieren:

- **Met Git (aanbevolen):** ga naar **Git**, kies **Remote Git hosting** en vul de URL van deze repo in. Laat Plesk deployen naar `httpdocs`.
- **Met de File Manager:** download deze repo als zip, upload die naar `httpdocs` en pak hem daar uit.

Upload nooit de mappen `node_modules` en `.next` of een `.env.local`-bestand.

### 3. Node.js instellen

Ga naar **Node.js** bij je domein en vul in:

| Instelling | Waarde |
| --- | --- |
| Node.js Version | 20.9 of hoger |
| Application Root | `/httpdocs` |
| Document Root | `/httpdocs/public` |
| Application Mode | `production` |
| Application Startup File | `server.js` |

Voeg onder **Custom environment variables** deze vijf variabelen toe, met de gegevens uit stap 1:

| Naam | Voorbeeld |
| --- | --- |
| `DB_HOST` | `localhost` |
| `DB_PORT` | `3306` |
| `DB_USER` | jouw databasegebruiker |
| `DB_PASSWORD` | jouw wachtwoord |
| `DB_NAME` | jouw databasenaam |

### 4. Installeren, bouwen en starten

1. Klik op **NPM install**.
2. Klik op **Run script**, typ `build` en wacht tot het klaar is.
3. Klik op **Enable Node.js**. Draait de app al, klik dan op **Restart App**.
4. Open je domein. Onderaan moet een groen bolletje staan met **database verbonden**.

## Een nieuwe versie deployen

Zo laat je zien dat een update echt live gaat:

1. Verhoog `version` in `package.json`, bijvoorbeeld van `1.0.0` naar `1.1.0`.
2. Zet de nieuwe code op de server (bij Git: **Pull updates**).
3. **Run script** `build`.
4. **Restart App**.
5. Ververs de pagina: de statusbalk toont de nieuwe versie.

Heb je iets aan `package.json` toegevoegd, zoals een nieuwe dependency? Klik dan eerst ook op **NPM install**.

## Problemen oplossen

| Wat je ziet | Oorzaak |
| --- | --- |
| `database niet bereikbaar (ER_NO_SUCH_TABLE)` | `schema.sql` is niet geïmporteerd (stap 1). |
| `database niet bereikbaar (ER_ACCESS_DENIED_ERROR)` | Gebruikersnaam of wachtwoord in de omgevingsvariabelen klopt niet. |
| `database niet bereikbaar (ECONNREFUSED)` | `DB_HOST` of `DB_PORT` klopt niet, of de database draait niet. |
| Foutpagina of de app start niet | De build is niet gedraaid, of de Node.js-versie is te oud. Kijk in de logs van het Node.js-scherm. |
| Wijzigingen zijn niet zichtbaar | Na nieuwe code altijd opnieuw `build` en **Restart App**. |

## Top 10 leegmaken

Begin je met een nieuwe klas? Voer dan in phpMyAdmin dit uit:

```sql
TRUNCATE scores;
```

## Lokaal draaien

1. Kopieer `.env.example` naar `.env.local` en vul je lokale databasegegevens in.
2. Importeer `schema.sql` in je lokale database.
3. Draai `npm install` en daarna `npm run dev`.
4. Open http://localhost:3000.

De tests draai je met `npm test`.
